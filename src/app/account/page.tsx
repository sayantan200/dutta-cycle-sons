import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen, inr } from "@/lib/money";
import { statusLabel } from "@/lib/orders";
import { requireUser } from "@/lib/session";
import { SignOutControl } from "@/components/SignOutControl";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 12,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">
        {session.user.role === "admin" ? "Shop admin" : "Rider"}
      </p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">{session.user.name || "Your account"}</h1>
      <p className="mt-3 text-sm text-neutral-400">{session.user.email}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/list" className="btn-ghost">My list</Link>
        {session.user.role === "admin" ? <Link href="/admin" className="btn-blaze">Open the shop desk</Link> : null}
        <SignOutControl />
      </div>

      <h2 className="mt-12 font-display text-3xl uppercase text-white">Orders</h2>
      {orders.length ? (
        <ul className="mt-4 space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="panel flex items-center justify-between gap-3 p-4 hover:border-blaze/40">
                <span>
                  <span className="block font-mono text-sm text-blaze">{order.id}</span>
                  <span className="text-xs text-neutral-500">{formatWhen(order.createdAt)} · {statusLabel(order.status)}</span>
                </span>
                <span className="font-semibold">{inr(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-neutral-400">No orders yet. <Link href="/shop" className="text-blaze">Find a cycle.</Link></p>
      )}
    </div>
  );
}
