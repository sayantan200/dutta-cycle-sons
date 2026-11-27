import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { prisma } from "@/lib/db";
import { quoteCart } from "@/lib/quote";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pay" };

export default async function CheckoutPage() {
  const session = await requireUser();
  const rows = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: { include: { offers: { include: { service: true } } } } },
  });
  if (!rows.length) redirect("/list");

  const quote = quoteCart(rows);
  const lines = quote.lines.map((line) => ({ name: line.name, qty: line.qty, price: line.price }));
  const subtotal = quote.subtotal;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Checkout</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">Pay, then the bill.</h1>
      <p className="mt-3 max-w-2xl text-sm text-neutral-400">
        UPI sends the bill to {session.user.email} as soon as you place the order. EMI and pay-at-shop wait until the desk marks the money received.
      </p>
      <div className="mt-8">
        <CheckoutForm lines={lines} subtotal={subtotal} upiId={process.env.STORE_UPI || "yourshop@upi"} />
      </div>
    </div>
  );
}
