import type { Metadata } from "next";
import { CycleForm } from "@/components/admin/CycleForm";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Add a cycle" };

export default async function NewCyclePage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, price: true },
  });

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Add a cycle</h1>
      <p className="mt-3 max-w-2xl text-sm text-neutral-400">Set the base price, the selling price, the action video, and which services this cycle offers.</p>
      <div className="panel mt-8 p-5 sm:p-6">
        <CycleForm services={services} selectedServiceIds={[]} />
      </div>
    </>
  );
}
