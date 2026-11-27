import type { Metadata } from "next";
import Link from "next/link";
import { CounterForm } from "@/components/admin/CounterForm";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Counter bill" };

export default async function CounterPage() {
  const products = await prisma.product.findMany({
    where: { inStock: true },
    orderBy: { name: "asc" },
    include: { offers: { include: { service: true } } },
  });
  const catalog = products.map((product) => ({
    id: product.id,
    name: product.name,
    sellingPrice: product.price,
    services: product.offers
      .map((offer) => offer.service)
      .filter((service) => service.active)
      .map((service) => ({ id: service.id, name: service.name, price: service.price })),
  }));

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Counter bill</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400">
        For a sale in the shop, ask for their name and mobile number. Send the bill on WhatsApp, or by email if they give an address. A text-message gateway is not connected, so the phone number is used for WhatsApp.
      </p>
      {catalog.length ? (
        <div className="mt-8">
          <CounterForm catalog={catalog} />
        </div>
      ) : (
        <p className="mt-8 text-sm text-neutral-400">Add a cycle before writing a counter bill. <Link href="/admin/cycles/new" className="text-amber-200">Add a cycle.</Link></p>
      )}
    </>
  );
}
