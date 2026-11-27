import { prisma } from "@/lib/db";
import { parseServiceIds } from "@/lib/quote";

export async function addProductToCart(userId: string, slugOrId: string, serviceIds: string[] = []) {
  const product = await prisma.product.findFirst({
    where: {
      inStock: true,
      OR: [{ slug: slugOrId }, { id: slugOrId }],
    },
  });
  if (!product) return null;

  const requested = [...new Set(serviceIds.filter(Boolean))];
  const offers = requested.length
    ? await prisma.cycleService.findMany({
        where: { productId: product.id, serviceId: { in: requested }, service: { active: true } },
        select: { serviceId: true },
      })
    : [];
  const selectedServices = JSON.stringify(offers.map((offer) => offer.serviceId));

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId: product.id } },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty: Math.min(20, existing.qty + 1), selectedServices },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId: product.id, qty: 1, selectedServices },
    });
  }

  return product.name;
}
