import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { deleteService } from "@/lib/actions/services";
import { prisma } from "@/lib/db";

type Params = { params: { id: string } };

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: Params) {
  const service = await prisma.service.findUnique({ where: { id: params.id } });
  if (!service) notFound();

  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Edit service</h1>
      <div className="panel mt-8 p-5 sm:p-6">
        <ServiceForm service={service} />
      </div>
      <form action={deleteService} className="mt-6">
        <input type="hidden" name="id" value={service.id} />
        <button className="text-sm font-semibold text-red-300">Remove this service</button>
      </form>
    </>
  );
}
