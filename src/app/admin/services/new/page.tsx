import type { Metadata } from "next";
import { ServiceForm } from "@/components/admin/ServiceForm";

export const metadata: Metadata = { title: "Add a service" };

export default function NewServicePage() {
  return (
    <>
      <h1 className="font-display text-5xl uppercase text-white">Add a service</h1>
      <div className="panel mt-8 p-5 sm:p-6">
        <ServiceForm />
      </div>
    </>
  );
}
