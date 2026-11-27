import { prisma } from "@/lib/db";
import { SOLD_STATUSES } from "@/lib/orders";

export type CycleSale = {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  sellingPrice: number;
  onlineQty: number;
  counterQty: number;
  qty: number;
  revenue: number;
};

export type ServiceSale = {
  name: string;
  qty: number;
  revenue: number;
};

export async function salesLedger() {
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });
  const online = await prisma.orderItem.findMany({
    where: { kind: "cycle", order: { status: { in: [...SOLD_STATUSES] } } },
    select: { productId: true, qty: true, price: true },
  });
  const counter = await prisma.counterBillLine.findMany({
    where: { kind: "cycle" },
    select: { productId: true, qty: true, unitPrice: true },
  });
  const serviceLines = [
    ...(await prisma.orderItem.findMany({
      where: { kind: "service", order: { status: { in: [...SOLD_STATUSES] } } },
      select: { name: true, qty: true, price: true },
    })).map((line) => ({ name: line.name, qty: line.qty, amount: line.price * line.qty })),
    ...(await prisma.counterBillLine.findMany({
      where: { kind: "service" },
      select: { name: true, qty: true, unitPrice: true },
    })).map((line) => ({ name: line.name, qty: line.qty, amount: line.unitPrice * line.qty })),
  ];

  const cycles: CycleSale[] = products.map((product) => {
    const onlineQty = online.filter((line) => line.productId === product.id).reduce((sum, line) => sum + line.qty, 0);
    const onlineRevenue = online
      .filter((line) => line.productId === product.id)
      .reduce((sum, line) => sum + line.price * line.qty, 0);
    const counterQty = counter.filter((line) => line.productId === product.id).reduce((sum, line) => sum + line.qty, 0);
    const counterRevenue = counter
      .filter((line) => line.productId === product.id)
      .reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      basePrice: product.basePrice,
      sellingPrice: product.price,
      onlineQty,
      counterQty,
      qty: onlineQty + counterQty,
      revenue: onlineRevenue + counterRevenue,
    };
  });

  const serviceMap = new Map<string, ServiceSale>();
  for (const line of serviceLines) {
    const current = serviceMap.get(line.name) ?? { name: line.name, qty: 0, revenue: 0 };
    current.qty += line.qty;
    current.revenue += line.amount;
    serviceMap.set(line.name, current);
  }

  const services = [...serviceMap.values()].sort((a, b) => b.qty - a.qty);
  const units = cycles.reduce((sum, cycle) => sum + cycle.qty, 0);
  const cycleRevenue = cycles.reduce((sum, cycle) => sum + cycle.revenue, 0);
  const serviceRevenue = services.reduce((sum, service) => sum + service.revenue, 0);

  return { cycles, services, units, cycleRevenue, serviceRevenue };
}
