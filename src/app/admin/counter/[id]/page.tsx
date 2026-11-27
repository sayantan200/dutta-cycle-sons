import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { ShareBill } from "@/components/ShareBill";
import { billFragment, billText, type BillInput } from "@/lib/bill";
import { prisma } from "@/lib/db";

type Params = { params: { id: string } };

export const metadata: Metadata = { title: "Counter bill" };

function whatsappPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export default async function CounterBillPage({ params }: Params) {
  const bill = await prisma.counterBill.findUnique({
    where: { id: params.id },
    include: { lines: true },
  });
  if (!bill) notFound();

  const input: BillInput = {
    id: bill.id,
    createdAt: bill.createdAt,
    customerName: bill.customerName,
    customerEmail: bill.email || "Not given",
    phone: bill.phone,
    address: "",
    fulfillment: "counter",
    paymentMode: "counter",
    paymentRef: null,
    items: bill.lines.map((line) => ({ name: line.name, qty: line.qty, price: line.unitPrice })),
    subtotal: bill.subtotal,
    deliveryCharge: 0,
    total: bill.total,
  };

  return (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">{bill.id}</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">{bill.customerName}</h1>
      {bill.channel === "email" && bill.billChannel === "email" ? (
        <p className="mt-3 text-sm text-neutral-200">The bill was emailed to {bill.email}.</p>
      ) : null}
      {bill.channel === "email" && bill.billChannel !== "email" ? (
        <p className="mt-3 text-sm text-neutral-300">Mail is not connected, so the bill was not emailed. Send it on WhatsApp instead.</p>
      ) : null}
      {bill.channel === "whatsapp" ? (
        <p className="mt-3 text-sm text-neutral-300">Open WhatsApp and send this bill to {bill.phone}.</p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-2 no-print">
        <ShareBill text={billText(input)} phone={whatsappPhone(bill.phone)} />
        <PrintButton />
      </div>
      <div className="bill-print mt-6" dangerouslySetInnerHTML={{ __html: billFragment(input) }} />
    </>
  );
}
