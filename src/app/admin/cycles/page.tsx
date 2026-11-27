import type { Metadata } from "next";
import Link from "next/link";
import { categoryLabel, toProduct } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/money";
import { salesLedger } from "@/lib/sales";

export const metadata: Metadata = { title: "Cycles" };

export default async function CyclesPage() {
  const [rows, ledger] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ category: "asc" }, { name: "asc" }],
      include: { _count: { select: { offers: true } } },
    }),
    salesLedger(),
  ]);
  const sold = new Map(ledger.cycles.map((cycle) => [cycle.id, cycle]));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl uppercase text-white">Cycles</h1>
          <p className="mt-3 max-w-2xl text-sm text-neutral-400">Base price is your cost. Selling price is what the rider pays. Services are chosen per cycle.</p>
        </div>
        <Link href="/admin/cycles/new" className="btn-blaze">Add a cycle</Link>
      </div>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-neutral-500">
            <tr>
              <th className="py-2">Cycle</th>
              <th>Base</th>
              <th>Selling</th>
              <th>Services</th>
              <th>Video</th>
              <th>Sold</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const product = toProduct(row);
              const sale = sold.get(product.id);
              return (
                <tr key={product.id} className="border-t border-white/10">
                  <td className="py-3">
                    <div className="font-semibold text-white">{product.name}</div>
                    <div className="text-xs text-neutral-500">{categoryLabel(product.category)}</div>
                  </td>
                  <td>{inr(product.basePrice)}</td>
                  <td>{inr(product.price)}</td>
                  <td>{row._count.offers}</td>
                  <td>{product.videoUrl ? "Yes" : "No"}</td>
                  <td>{sale?.qty ?? 0}</td>
                  <td className="text-right">
                    <Link href={`/admin/cycles/${product.id}`} className="font-semibold text-amber-200">Edit</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
