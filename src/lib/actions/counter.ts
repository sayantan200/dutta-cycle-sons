"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { billDocument, billFragment, billText, type BillInput } from "@/lib/bill";
import { prisma } from "@/lib/db";
import { deliverBill } from "@/lib/mail";
import { requireAdmin } from "@/lib/session";

function counterId() {
  return `CNT-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createCounterBill(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();
  const customerName = String(formData.get("customerName") || "").trim();
  const phone = String(formData.get("phone") || "").replace(/\s/g, "");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const channel = String(formData.get("channel") || "");
  const lineCount = Number(formData.get("lineCount") || 0);

  if (customerName.length < 2) return { error: "Ask for the customer's name." };
  if (!/^[6-9]\d{9}$/.test(phone)) return { error: "Enter a 10-digit mobile number." };
  if (channel !== "whatsapp" && channel !== "email") return { error: "Choose WhatsApp or email." };
  if (channel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Email needs an address to send to." };
  }
  if (!Number.isInteger(lineCount) || lineCount < 1 || lineCount > 12) {
    return { error: "Add at least one cycle." };
  }

  const lines: { productId: string; name: string; kind: "cycle" | "service"; qty: number; unitPrice: number }[] = [];

  for (let index = 0; index < lineCount; index += 1) {
    const productId = String(formData.get(`line-${index}-product`) || "");
    const qty = Number(formData.get(`line-${index}-qty`) || 0);
    if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return { error: "Each line needs a cycle and a quantity." };
    }
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { offers: { include: { service: true } } },
    });
    if (!product || !product.inStock) return { error: "One of those cycles is not on the floor." };

    lines.push({ productId, name: product.name, kind: "cycle", qty, unitPrice: product.price });
    const chosen = new Set(formData.getAll(`line-${index}-service`).map(String));
    for (const offer of product.offers) {
      if (!chosen.has(offer.serviceId) || !offer.service.active) continue;
      lines.push({
        productId,
        name: offer.service.name,
        kind: "service",
        qty,
        unitPrice: offer.service.price,
      });
    }
  }

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  let id = counterId();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const exists = await prisma.counterBill.findUnique({ where: { id } });
    if (!exists) break;
    id = counterId();
  }

  await prisma.counterBill.create({
    data: {
      id,
      customerName,
      phone,
      email,
      channel,
      subtotal,
      total: subtotal,
      lines: { create: lines },
    },
  });

  const input: BillInput = {
    id,
    createdAt: new Date(),
    customerName,
    customerEmail: email || "Not given",
    phone,
    address: "",
    fulfillment: "counter",
    paymentMode: "counter",
    paymentRef: null,
    items: lines.map((line) => ({ name: line.name, qty: line.qty, price: line.unitPrice })),
    subtotal,
    deliveryCharge: 0,
    total: subtotal,
  };
  const channelResult = await deliverBill(
    {
      to: email || "counter@duttacycle.local",
      orderId: id,
      html: billDocument(billFragment(input)),
      text: billText(input),
    },
    channel === "email",
  );

  await prisma.counterBill.update({
    where: { id },
    data: { billChannel: channel === "email" ? channelResult : "whatsapp" },
  });

  revalidatePath("/", "layout");
  redirect(`/admin/counter/${id}`);
}
