import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { ShareBill } from "@/components/ShareBill";
import { resendBill } from "@/lib/actions";
import { billFragment, billText, type BillInput } from "@/lib/bill";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/money";
import { fulfillmentLabel, paymentLabel, statusLabel } from "@/lib/orders";
import { requireUser } from "@/lib/session";

type Params = { params: { id: string }; searchParams: { fresh?: string; notice?: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: params.id };
}

export default async function OrderPage({ params, searchParams }: Params) {
  const session = await requireUser();
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true },
  });
  if (!order) notFound();
  if (order.userId !== session.user.id && session.user.role !== "admin") {
    redirect(`/track?id=${order.id}`);
  }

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">{statusLabel(order.status)}</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">{order.id}</h1>
      <p className="mt-3 text-sm text-neutral-400">{formatWhen(order.createdAt)} · {fulfillmentLabel(order.fulfillment)} · {paymentLabel(order.paymentMode)}</p>

      {searchParams.fresh ? <p className="mt-4 text-sm text-neutral-200">Order placed for {order.customerEmail}.</p> : null}
      {order.billChannel === "email" ? (
        <p className="mt-4 text-sm text-neutral-200">The bill was emailed to {order.customerEmail}.</p>
      ) : null}
      {order.billChannel === "saved" ? (
        <p className="mt-4 text-sm leading-relaxed text-neutral-300">
          The bill is ready below for {order.customerEmail}. Email is not connected yet, so it was saved on the shop computer instead of being sent. Add the SMTP settings to send it automatically. You can print it or share it on WhatsApp now.
        </p>
      ) : null}
      {!order.billChannel ? (
        <p className="mt-4 text-sm leading-relaxed text-neutral-300">
          The bill is sent to {order.customerEmail} once this payment is marked received at the shop desk.
        </p>
      ) : null}
      {searchParams.notice === "email" ? <p className="mt-2 text-sm text-neutral-200">Bill sent again.</p> : null}

      {order.billChannel ? (
        <>
          <div className="mt-6 flex flex-wrap gap-2 no-print">
            <PrintButton />
            <ShareBill text={billText(input)} phone={process.env.STORE_WHATSAPP || ""} />
            <form action={resendBill}>
              <input type="hidden" name="orderId" value={order.id} />
              <button className="btn-ghost">Send the bill again</button>
            </form>
            <Link href={`/track?id=${order.id}`} className="btn-ghost">Track</Link>
          </div>
          <div className="bill-print mt-6" dangerouslySetInnerHTML={{ __html: billFragment(input) }} />
        </>
      ) : (
        <ul className="panel mt-6 divide-y divide-white/10 p-5 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2">
              <span>{item.qty} × {item.name}</span>
              <span>{inr(item.price * item.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between py-3 font-display text-3xl text-white">
            <span>Total</span>
            <span>{inr(order.total)}</span>
          </li>
        </ul>
      )}
    </div>
  );
}
