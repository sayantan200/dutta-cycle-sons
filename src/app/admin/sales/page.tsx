import type { Metadata } from "next";
import Link from "next/link";
import { inr } from "@/lib/money";
import { salesLedger } from "@/lib/sales";

export const metadata: Metadata = { title: "Sales" };

export default async function SalesPage() {
  const ledger = await salesLedger();

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Sales</h1>
      <p className="mt-3 max-w-2xl text-sm text-neutral-400">
        A cycle counts as sold after online payment, or as soon as you write a counter bill. Orders still waiting for EMI or counter payment are not counted yet.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="panel p-4"><p className="font-display text-3xl text-white">{ledger.units}</p><p className="text-xs text-neutral-400">Cycles sold</p></div>
        <div className="panel p-4"><p className="font-display text-3xl text-white">{inr(ledger.cycleRevenue)}</p><p className="text-xs text-neutral-400">Cycle takings</p></div>
        <div className="panel p-4"><p className="font-display text-3xl text-white">{inr(ledger.serviceRevenue)}</p><p className="text-xs text-neutral-400">Service takings</p></div>
      </div>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="py-2">Cycle</th>
              <th>Online</th>
              <th>Counter</th>
              <th>Total</th>
              <th>Takings</th>
            </tr>
          </thead>
          <tbody>
            {ledger.cycles.map((cycle) => (
              <tr key={cycle.id} className="border-t border-white/10">
                <td className="py-3">
                  <Link href={`/admin/cycles/${cycle.id}`} className="font-semibold text-white">{cycle.name}</Link>
                </td>
                <td>{cycle.onlineQty}</td>
                <td>{cycle.counterQty}</td>
                <td>{cycle.qty}</td>
                <td>{inr(cycle.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-12 font-display text-3xl uppercase text-white">Services sold</h2>
      {ledger.services.length ? (
        <ul className="mt-4 space-y-2">
          {ledger.services.map((service) => (
            <li key={service.name} className="panel flex justify-between px-4 py-3 text-sm">
              <span>{service.name}</span>
              <span className="text-neutral-400">{service.qty} · {inr(service.revenue)}</span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-sm text-neutral-400">No services have been sold yet.</p>}
    </>
  );
}
