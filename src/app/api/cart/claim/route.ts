import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { addProductToCart } from "@/lib/cart";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug") || "";
  const serviceIds = (url.searchParams.get("services") || "").split(",").map((item) => item.trim()).filter(Boolean);
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    const next = `/api/cart/claim?slug=${encodeURIComponent(slug)}&services=${encodeURIComponent(serviceIds.join(","))}`;
    return NextResponse.redirect(new URL(`/signin?next=${encodeURIComponent(next)}`, url.origin));
  }

  if (session.user.role === "admin") {
    const product = slug
      ? await prisma.product.findFirst({ where: { OR: [{ slug }, { id: slug }] }, select: { id: true } })
      : null;
    return NextResponse.redirect(new URL(product ? `/admin/cycles/${product.id}` : "/admin/cycles", url.origin));
  }

  if (slug) await addProductToCart(session.user.id, slug, serviceIds);
  return NextResponse.redirect(new URL("/list?added=1", url.origin));
}
