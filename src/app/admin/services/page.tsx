import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/money";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { offers: true } } },
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl uppercase text-white">Services</h1>
          <p className="mt-3 max-w-2xl text-sm text-neutral-400">Create the workshop services once. Then choose, on each cycle, how many of them that cycle should offer.</p>
        </div>
        <Link href="/admin/services/new" className="btn-blaze">Add a service</Link>
      </div>
      <ul className="mt-8 space-y-3">
        {services.length ? services.map((service) => (
          <li key={service.id} className="panel flex items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold text-white">{service.name}</p>
              <p className="text-xs text-neutral-500">
                {service.price === 0 ? "Included" : inr(service.price)} · on {service._count.offers} cycles · {service.active ? "Available" : "Hidden"}
              </p>
            </div>
            <Link href={`/admin/services/${service.id}`} className="text-sm font-semibold text-amber-200">Edit</Link>
          </li>
        )) : <p className="text-sm text-neutral-400">No services yet.</p>}
      </ul>
    </>
  );
}
