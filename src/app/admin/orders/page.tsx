import type { Metadata } from "next";
import Link from "next/link";
import { setOrderStatus } from "@/lib/actions";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/money";
import { ORDER_STATUSES, statusLabel } from "@/lib/orders";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }: { searchParams: { updated?: string } }) {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Orders</h1>
      <p className="mt-3 max-w-2xl text-sm text-neutral-400">
        Match a UPI reference in your UPI app. Mark EMI and counter payments as paid when the money arrives — that sends the bill. Cancel anything that does not match.
      </p>
      {searchParams.updated ? <p className="mt-4 text-sm text-neutral-200">Order updated.</p> : null}
      <div className="mt-8 space-y-4">
        {orders.length ? orders.map((order) => (
          <article key={order.id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/orders/${order.id}`} className="font-mono text-sm text-blaze">{order.id}</Link>
                <p className="mt-1 text-sm text-white">{order.customerName} · {order.customerEmail}</p>
                <p className="text-xs text-neutral-500">{order.phone} · {formatWhen(order.createdAt)} · {inr(order.total)}</p>
                {order.paymentRef ? <p className="mt-1 text-xs text-amber-200">UPI reference {order.paymentRef}</p> : null}
                <p className="mt-2 text-sm text-neutral-400">{order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}</p>
              </div>
              <form action={setOrderStatus} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="orderId" value={order.id} />
                <select name="status" defaultValue={order.status} className="field w-auto">
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>{statusLabel(status)}</option>
                  ))}
                </select>
                <button className="btn-ghost">Update</button>
              </form>
            </div>
          </article>
        )) : <p className="text-sm text-neutral-400">No orders yet.</p>}
      </div>
    </>
  );
}
