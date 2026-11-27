"use client";

import { useFormState, useFormStatus } from "react-dom";
import { placeOrder } from "@/lib/actions";
import { deliveryCharge, EMI_MIN, inr } from "@/lib/money";
import { useState } from "react";

type Line = { name: string; qty: number; price: number };

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button className="btn-blaze w-full" disabled={pending}>
      {pending ? "Placing the order…" : "Place order"}
    </button>
  );
}

export function CheckoutForm({
  lines,
  subtotal,
  upiId,
}: {
  lines: Line[];
  subtotal: number;
  upiId: string;
}) {
  const [state, action] = useFormState(placeOrder, { error: undefined });
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("delivery");
  const [payment, setPayment] = useState<"upi" | "emi" | "pickup">("upi");
  const fee = deliveryCharge(subtotal, fulfillment);
  const total = subtotal + fee;
  const emiOk = subtotal >= EMI_MIN;

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {state.error ? <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{state.error}</p> : null}

        <fieldset className="panel space-y-3 p-5">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">How it reaches you</legend>
          <label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 p-3">
            <input type="radio" name="fulfillment" value="delivery" checked={fulfillment === "delivery"} onChange={() => setFulfillment("delivery")} />
            <span>
              <span className="block text-sm font-semibold">Home delivery</span>
              <span className="text-xs text-neutral-400">{fee ? `${inr(fee)} under ${inr(15000)}` : "Free at this total"}</span>
            </span>
          </label>
          <label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 p-3">
            <input
              type="radio"
              name="fulfillment"
              value="pickup"
              checked={fulfillment === "pickup"}
              onChange={() => setFulfillment("pickup")}
            />
            <span>
              <span className="block text-sm font-semibold">Store pickup</span>
              <span className="text-xs text-neutral-400">₹0 to reserve. Pay at the counter, or pay by UPI now.</span>
            </span>
          </label>
          {fulfillment === "delivery" ? (
            <label className="block text-sm">
              Address
              <textarea name="address" required minLength={8} rows={3} className="field mt-2" placeholder="House, street, area, PIN" />
            </label>
          ) : (
            <input type="hidden" name="address" value="" />
          )}
        </fieldset>

        <fieldset className="panel space-y-3 p-5">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">Payment</legend>
          <label className="block text-sm">
            Mobile number
            <input name="phone" required inputMode="numeric" autoComplete="tel" pattern="[6-9][0-9]{9}" className="field mt-2" placeholder="10-digit mobile" />
          </label>
          <label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 p-3">
            <input type="radio" name="paymentMode" value="upi" checked={payment === "upi"} onChange={() => setPayment("upi")} />
            <span>
              <span className="block text-sm font-semibold">UPI — bill goes out now</span>
              <span className="text-xs text-neutral-400">Pay {upiId}, then enter the reference. The bill is emailed to the Google account you used.</span>
            </span>
          </label>
          {payment === "upi" ? (
            <label className="block text-sm">
              UPI reference
              <input name="paymentRef" required minLength={6} maxLength={22} className="field mt-2 uppercase" placeholder="UTR or reference" />
            </label>
          ) : null}
          <label className={`flex gap-3 rounded-xl border border-white/10 p-3 ${emiOk ? "cursor-pointer" : "opacity-50"}`}>
            <input
              type="radio"
              name="paymentMode"
              value="emi"
              disabled={!emiOk}
              checked={payment === "emi"}
              onChange={() => setPayment("emi")}
            />
            <span>
              <span className="block text-sm font-semibold">Bank EMI</span>
              <span className="text-xs text-neutral-400">
                {emiOk ? "The bill is sent when the shop marks the EMI payment received." : "Available above ₹6,000."}
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer gap-3 rounded-xl border border-white/10 p-3">
            <input
              type="radio"
              name="paymentMode"
              value="pickup"
              checked={payment === "pickup"}
              onChange={() => {
                setPayment("pickup");
                setFulfillment("pickup");
              }}
            />
            <span>
              <span className="block text-sm font-semibold">Pay at the shop</span>
              <span className="text-xs text-neutral-400">The bill is sent when the counter marks the payment.</span>
            </span>
          </label>
        </fieldset>
      </div>

      <aside className="panel h-fit p-5 lg:col-span-5">
        <h2 className="font-display text-2xl uppercase text-white">Your list</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((line, index) => (
            <li key={`${line.name}-${index}`} className="flex justify-between gap-3">
              <span className="text-neutral-300">{line.qty} × {line.name}</span>
              <span>{inr(line.price * line.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{inr(fee)}</span></div>
          <div className="flex justify-between font-display text-3xl text-white"><span>Total</span><span>{inr(total)}</span></div>
        </div>
        <div className="mt-5">
          <Submit />
        </div>
      </aside>
    </form>
  );
}
