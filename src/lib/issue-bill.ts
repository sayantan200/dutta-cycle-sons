import { prisma } from "@/lib/db";
import { billDocument, billFragment, billText, type BillInput } from "@/lib/bill";
import { deliverBill } from "@/lib/mail";

export async function issueBill(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.status === "cancelled") return null;

  const input: BillInput = {
    id: order.id,
    createdAt: order.createdAt,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    phone: order.phone,
    address: order.address,
    fulfillment: order.fulfillment,
    paymentMode: order.paymentMode,
    paymentRef: order.paymentRef,
    items: order.items.map((item) => ({ name: item.name, qty: item.qty, price: item.price })),
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    total: order.total,
  };

  const fragment = billFragment(input);
  const channel = await deliverBill({
    to: order.customerEmail,
    orderId: order.id,
    html: billDocument(fragment),
    text: billText(input),
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      billChannel: channel,
      billSentAt: channel === "email" ? new Date() : null,
    },
  });

  return channel;
}
