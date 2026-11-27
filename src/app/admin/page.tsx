import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/money";
import { salesLedger } from "@/lib/sales";

export const metadata: Metadata = { title: "Shop desk" };

export default async function AdminHomePage() {
  const [ledger, serviceCount, counterCount] = await Promise.all([
    salesLedger(),
    prisma.service.count(),
    prisma.counterBill.count(),
  ]);
  const leaders = [...ledger.cycles].sort((a, b) => b.qty - a.qty).slice(0, 5);

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Overview</h1>
      <p className="mt-3 max-w-2xl text-sm text-neutral-400">
        Add cycles with a base price, a selling price, and a video. Attach only the services that cycle should offer. Sales counts online orders that are paid, plus every counter bill.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [String(ledger.cycles.length), "Cycles on the floor"],
          [String(serviceCount), "Services"],
          [String(ledger.units), "Cycles sold"],
          [inr(ledger.cycleRevenue + ledger.serviceRevenue), "Taken in"],
        ].map(([value, label]) => (
          <div key={label} className="panel p-4">
            <p className="font-display text-3xl text-white">{value}</p>
            <p className="text-xs text-neutral-400">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/admin/cycles/new" className="btn-blaze">Add a cycle</Link>
        <Link href="/admin/services/new" className="btn-ghost">Add a service</Link>
        <Link href="/admin/counter" className="btn-ghost">Counter bill</Link>
      </div>
      <h2 className="mt-12 font-display text-3xl uppercase text-white">What has sold</h2>
      <ul className="mt-4 space-y-2">
        {leaders.map((cycle) => (
          <li key={cycle.id} className="panel flex items-center justify-between px-4 py-3 text-sm">
            <span className="text-white">{cycle.name}</span>
            <span className="text-neutral-400">{cycle.qty} sold · {inr(cycle.revenue)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-neutral-500">{counterCount} counter bills in the book. <Link href="/admin/sales" className="text-amber-200">Open the full sales book.</Link></p>
    </>
  );
}
