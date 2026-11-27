import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CycleForm } from "@/components/admin/CycleForm";
import { DeleteProductButton } from "@/components/DeleteProductButton";
import { toProduct } from "@/lib/catalog";
import { prisma } from "@/lib/db";

type Params = { params: { id: string } };

export const metadata: Metadata = { title: "Edit cycle" };

export default async function EditCyclePage({ params }: Params) {
  const row = await prisma.product.findUnique({
    where: { id: params.id },
    include: { offers: true },
  });
  if (!row) notFound();
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, price: true },
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-5xl uppercase text-white">Edit cycle</h1>
        <Link href={`/product/${row.slug}`} className="text-sm font-semibold text-blaze">View on the floor</Link>
      </div>
      <div className="panel mt-8 p-5 sm:p-6">
        <CycleForm product={toProduct(row)} services={services} selectedServiceIds={row.offers.map((offer) => offer.serviceId)} />
      </div>
      <div className="mt-6">
        <DeleteProductButton id={row.id} />
      </div>
    </>
  );
}
