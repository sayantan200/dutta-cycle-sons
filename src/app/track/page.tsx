import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/money";
import { statusLabel, trackStep } from "@/lib/orders";

export const metadata: Metadata = { title: "Track" };

export default async function TrackPage({ searchParams }: { searchParams: { id?: string } }) {
  const id = (searchParams.id || "").trim().toUpperCase();
  const order = id
    ? await prisma.order.findUnique({ where: { id }, include: { items: true } })
    : null;
  const session = await getServerSession(authOptions);
  const owns = Boolean(order && session?.user && (session.user.id === order.userId || session.user.role === "admin"));
  const steps = order
    ? [
        "Order placed",
        "Payment received and bill sent",
        "Workshop assembly",
        order.fulfillment === "pickup" ? "Ready at the shop" : "Out for delivery",
        "With the rider",
      ]
    : [];
  const current = order ? trackStep(order.status) : 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Orders</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">Track a cycle.</h1>
      <form action="/track" className="mt-6 flex gap-2">
        <input name="id" defaultValue={id} placeholder="DCS-2026-……" className="field uppercase" />
        <button className="btn-blaze">Look up</button>
      </form>

      {id && !order ? <p className="mt-6 text-sm text-neutral-400">No order uses that number.</p> : null}

      {order ? (
        <div className="panel mt-8 p-6">
          <p className="font-mono text-sm text-blaze">{order.id}</p>
          <h2 className="mt-2 font-display text-3xl uppercase text-white">{statusLabel(order.status)}</h2>
          <p className="mt-2 text-sm text-neutral-400">{formatWhen(order.createdAt)} · {inr(order.total)}</p>
          <ul className="mt-4 space-y-1 text-sm text-neutral-300">
            {order.items.map((item) => (
              <li key={item.id}>{item.qty} × {item.name}</li>
            ))}
          </ul>
          {order.status === "cancelled" ? (
            <p className="mt-6 text-sm text-neutral-300">This order was cancelled.</p>
          ) : (
            <ol className="mt-6 space-y-3">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${index <= current ? "bg-blaze" : "bg-white/20"}`} />
                  <span className={index <= current ? "text-white" : "text-neutral-500"}>{step}</span>
                </li>
              ))}
            </ol>
          )}
          {owns ? (
            <Link href={`/orders/${order.id}`} className="btn-blaze mt-6">Open the bill</Link>
          ) : (
            <p className="mt-6 text-xs text-neutral-500">Sign in with the same Google account to open the full bill.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
