"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { addProductToCart } from "@/lib/cart";
import { quoteCart } from "@/lib/quote";
import { PRODUCT_CATEGORIES, slugify } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { issueBill } from "@/lib/issue-bill";
import { deliveryCharge, EMI_MIN } from "@/lib/money";
import { makeOrderId, ORDER_STATUSES } from "@/lib/orders";
import { requireAdmin, requireUser } from "@/lib/session";

function refreshShop() {
  revalidatePath("/", "layout");
}

export async function addToList(slug: string, serviceIds: string[] = []) {
  const session = await getServerSession(authOptions);
  const services = serviceIds.join(",");
  if (!session?.user?.id) {
    redirect(`/signin?next=${encodeURIComponent(`/api/cart/claim?slug=${slug}&services=${encodeURIComponent(services)}`)}`);
  }
  if (session.user.role === "admin") {
    const product = slug
      ? await prisma.product.findFirst({ where: { OR: [{ slug }, { id: slug }] }, select: { id: true } })
      : null;
    redirect(product ? `/admin/cycles/${product.id}` : "/admin/cycles");
  }
  const name = await addProductToCart(session.user.id, slug, serviceIds);
  refreshShop();
  return name;
}

export async function updateQty(formData: FormData) {
  const session = await requireUser();
  const productId = String(formData.get("productId") || "");
  const qty = Number(formData.get("qty"));
  if (!productId) return;

  if (!Number.isFinite(qty) || qty < 1) {
    await prisma.cartItem.deleteMany({ where: { userId: session.user.id, productId } });
  } else {
    await prisma.cartItem.updateMany({
      where: { userId: session.user.id, productId },
      data: { qty: Math.min(20, Math.floor(qty)) },
    });
  }
  refreshShop();
}

function isHttp(value: string) {
  if (value.length > 2000) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function lines(formData: FormData, key: string) {
  return String(formData.get(key) || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const productSchema = z.object({
  name: z.string().trim().min(2, "Name the cycle.").max(80),
  category: z.enum(["mtb", "road", "ebike", "kids", "accessories"]),
  subCategory: z.string().trim().max(40).optional(),
  basePrice: z.coerce.number().int("Use a whole rupee base price.").min(0, "Base price cannot be negative.").max(10_000_000),
  sellingPrice: z.coerce.number().int("Use a whole rupee selling price.").positive("Set the selling price.").max(10_000_000),
  badge: z.string().trim().max(32).optional(),
  accent: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Use a hex colour like #FF5A1F."),
  description: z.string().trim().max(600).optional(),
  imageUrl: z.string().trim().refine(isHttp, "Add an http(s) image link."),
  videoUrl: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isHttp(value), "Use an http(s) video link."),
  inStock: z.boolean(),
});

export async function saveProduct(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    subCategory: String(formData.get("subCategory") || "") || undefined,
    basePrice: formData.get("basePrice"),
    sellingPrice: formData.get("sellingPrice"),
    badge: String(formData.get("badge") || "") || undefined,
    accent: formData.get("accent") || "#FF5A1F",
    description: String(formData.get("description") || "") || undefined,
    imageUrl: formData.get("imageUrl"),
    videoUrl: String(formData.get("videoUrl") || "") || undefined,
    inStock: formData.get("inStock") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const specs = lines(formData, "specs");
  const gallery = lines(formData, "gallery");
  const frames360 = lines(formData, "frames360");
  if (specs.length > 12 || specs.some((line) => line.length > 80)) {
    return { error: "Keep each spec short, and use 12 lines or fewer." };
  }
  if (gallery.length > 8 || frames360.length > 36) {
    return { error: "Use up to 8 gallery photos and 36 spin frames." };
  }
  if ([...gallery, ...frames360].some((link) => !isHttp(link))) {
    return { error: "Every photo link needs to start with http:// or https://." };
  }
  if (!PRODUCT_CATEGORIES.some((item) => item.id === parsed.data.category)) {
    return { error: "Choose a category." };
  }

  const data = {
    name: parsed.data.name,
    category: parsed.data.category,
    subCategory: parsed.data.subCategory || null,
    price: parsed.data.sellingPrice,
    basePrice: parsed.data.basePrice,
    badge: parsed.data.badge || null,
    accent: parsed.data.accent,
    description: parsed.data.description || "",
    specs: JSON.stringify(specs),
    imageUrl: parsed.data.imageUrl,
    gallery: JSON.stringify(gallery.length ? gallery : [parsed.data.imageUrl]),
    frames360: JSON.stringify(frames360),
    videoUrl: parsed.data.videoUrl || null,
    inStock: parsed.data.inStock,
  };

  const id = String(formData.get("id") || "");
  const requestedServices = formData.getAll("serviceIds").map((value) => String(value));
  let productId = id;
  if (id) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return { error: "That cycle is no longer on the floor." };
    await prisma.product.update({ where: { id }, data });
  } else {
    let slug = slugify(parsed.data.name);
    let suffix = 2;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${slugify(parsed.data.name)}-${suffix++}`;
    }
    const created = await prisma.product.create({ data: { ...data, slug } });
    productId = created.id;
  }

  const allowed = requestedServices.length
    ? await prisma.service.findMany({
        where: { id: { in: requestedServices }, active: true },
        select: { id: true },
      })
    : [];
  await prisma.cycleService.deleteMany({ where: { productId } });
  if (allowed.length) {
    await prisma.cycleService.createMany({
      data: allowed.map((service) => ({ productId, serviceId: service.id })),
    });
  }

  refreshShop();
  redirect("/admin/cycles");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await prisma.product.deleteMany({ where: { id } });
  refreshShop();
  redirect("/admin/cycles");
}

export async function placeOrder(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const session = await requireUser();
  const cart = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: { include: { offers: { include: { service: true } } } } },
  });
  if (!cart.length) redirect("/list");
  const quote = quoteCart(cart);

  const soldOut = cart.find((item) => !item.product.inStock);
  if (soldOut) return { error: `${soldOut.product.name} just left the floor. Remove it to continue.` };

  const phone = String(formData.get("phone") || "").replace(/\s/g, "");
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Enter a 10-digit Indian mobile number." };

  const rawFulfillment = String(formData.get("fulfillment") || "");
  const paymentMode = String(formData.get("paymentMode") || "");
  const address = String(formData.get("address") || "").trim();
  const paymentRef = String(formData.get("paymentRef") || "").replace(/\s/g, "").toUpperCase();
  const requestedFulfillment = rawFulfillment === "pickup" || rawFulfillment === "delivery" ? rawFulfillment : null;

  if (!requestedFulfillment) return { error: "Choose pickup or delivery." };
  if (!["upi", "emi", "pickup"].includes(paymentMode)) {
    return { error: "Choose how you will pay." };
  }
  const fulfillment = paymentMode === "pickup" ? "pickup" : requestedFulfillment;
  if (fulfillment === "delivery" && address.length < 8) {
    return { error: "Add the delivery address." };
  }
  if (address.length > 400) return { error: "Shorten the address a little." };

  const subtotal = quote.subtotal;
  if (paymentMode === "emi" && subtotal < EMI_MIN) {
    return { error: "EMI starts at ₹6,000." };
  }
  if (paymentMode === "upi" && !/^[A-Z0-9]{6,22}$/.test(paymentRef)) {
    return { error: "Enter the UPI reference after you pay." };
  }

  const email = session.user.email || "";
  if (!email) return { error: "Your account has no email, so the bill has nowhere to go." };

  const fee = deliveryCharge(subtotal, fulfillment);
  const status = paymentMode === "upi" ? "paid" : paymentMode === "emi" ? "emi_pending" : "reserved";

  let orderId = makeOrderId();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const exists = await prisma.order.findUnique({ where: { id: orderId } });
    if (!exists) break;
    orderId = makeOrderId();
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.create({
      data: {
        id: orderId,
        userId: session.user.id,
        customerName: session.user.name?.trim() || "Rider",
        customerEmail: email.toLowerCase(),
        phone,
        address,
        status,
        fulfillment,
        paymentMode,
        paymentRef: paymentMode === "upi" ? paymentRef : null,
        subtotal,
        deliveryCharge: fee,
        total: subtotal + fee,
        items: {
          create: quote.lines.map((line) => ({
            productId: line.productId,
            name: line.name,
            price: line.price,
            qty: line.qty,
            kind: line.kind,
          })),
        },
      },
    });
    await tx.cartItem.deleteMany({ where: { userId: session.user.id } });
  });

  if (status === "paid") {
    try {
      await issueBill(orderId);
    } catch (error) {
      console.error("Bill was not issued:", error);
    }
  }
  refreshShop();
  redirect(`/orders/${orderId}?fresh=1`);
}

export async function setOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "");
  if (!ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) return;

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return;

  await prisma.order.update({ where: { id }, data: { status } });
  if (status === "paid" && order.status !== "paid") {
    try {
      await issueBill(id);
    } catch (error) {
      console.error("Bill was not issued:", error);
    }
  }
  refreshShop();
  redirect("/admin/orders?updated=1");
}

export async function resendBill(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("orderId") || "");
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return;
  const owns = order.userId === session.user.id || session.user.role === "admin";
  if (!owns || !order.billChannel) return;
  const channel = await issueBill(id);
  redirect(`/orders/${id}?notice=${channel ?? "saved"}`);
}
