import { formatWhen, inr } from "@/lib/money";
import { fulfillmentLabel, paymentLabel } from "@/lib/orders";

export type BillInput = {
  id: string;
  createdAt: Date;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  fulfillment: string;
  paymentMode: string;
  paymentRef: string | null;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
};

function shop() {
  return {
    upi: process.env.STORE_UPI || "yourshop@upi",
    address: process.env.STORE_ADDRESS || "Dutta Cycle & Sons Showroom",
    phone: process.env.STORE_PHONE || "",
  };
}

export function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function billFragment(input: BillInput) {
  const details = shop();
  const rows = input.items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #ececef;">${esc(item.name)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #ececef;text-align:center;">${item.qty}</td>
          <td style="padding:10px 0;border-bottom:1px solid #ececef;text-align:right;">${esc(inr(item.price))}</td>
          <td style="padding:10px 0;border-bottom:1px solid #ececef;text-align:right;">${esc(inr(item.price * item.qty))}</td>
        </tr>`,
    )
    .join("");

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;background:#ffffff;color:#14141a;border-radius:18px;overflow:hidden;border:1px solid #e6e6ea;">
      <div style="background:#0b0b0f;color:#ffffff;padding:28px 32px;">
        <div style="font-size:12px;letter-spacing:0.22em;color:#ff5a1f;font-weight:700;">DUTTA CYCLE &amp; SONS</div>
        <div style="font-size:28px;font-weight:700;margin-top:8px;">Bill ${esc(input.id)}</div>
        <div style="margin-top:6px;color:#c8c8d0;font-size:13px;">${esc(formatWhen(input.createdAt))} · Prices include tax</div>
      </div>
      <div style="padding:28px 32px;">
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b76;">Billed to</p>
        <p style="margin:0;font-size:16px;font-weight:700;">${esc(input.customerName)}</p>
        <p style="margin:4px 0 0;font-size:14px;">${esc(input.customerEmail)}</p>
        <p style="margin:2px 0 0;font-size:14px;">${esc(input.phone)}</p>
        ${input.address ? `<p style="margin:8px 0 0;font-size:14px;white-space:pre-wrap;">${esc(input.address)}</p>` : ""}
        <p style="margin:16px 0 0;font-size:14px;">${esc(fulfillmentLabel(input.fulfillment))} · ${esc(paymentLabel(input.paymentMode))}${input.paymentRef ? ` · Ref ${esc(input.paymentRef)}` : ""}</p>
        <table style="width:100%;border-collapse:collapse;margin-top:22px;font-size:14px;">
          <thead>
            <tr style="color:#6b6b76;text-align:left;">
              <th style="padding-bottom:8px;font-weight:600;">Item</th>
              <th style="padding-bottom:8px;font-weight:600;text-align:center;">Qty</th>
              <th style="padding-bottom:8px;font-weight:600;text-align:right;">Rate</th>
              <th style="padding-bottom:8px;font-weight:600;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:18px;margin-left:auto;max-width:240px;font-size:14px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Subtotal</span><span>${esc(inr(input.subtotal))}</span></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Delivery</span><span>${esc(inr(input.deliveryCharge))}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;padding-top:8px;border-top:2px solid #0b0b0f;"><span>Total</span><span>${esc(inr(input.total))}</span></div>
        </div>
        <p style="margin:28px 0 0;font-size:13px;color:#6b6b76;">Pay to UPI ${esc(details.upi)}. ${esc(details.address)}${details.phone ? ` · ${esc(details.phone)}` : ""}</p>
        <p style="margin:8px 0 0;font-size:12px;color:#8a8a96;">Computer-generated bill from Dutta Cycle &amp; Sons. The workshop matches a UPI reference before the cycle leaves the floor.</p>
      </div>
    </div>`;
}

export function billDocument(fragment: string) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Bill</title></head><body style="margin:0;padding:24px;background:#f4f4f5;">${fragment}</body></html>`;
}

export function billText(input: BillInput) {
  const details = shop();
  const lines = [
    "Dutta Cycle & Sons",
    `Bill ${input.id}`,
    formatWhen(input.createdAt),
    "",
    `${input.customerName}`,
    input.customerEmail,
    input.phone,
    input.address,
    `${fulfillmentLabel(input.fulfillment)} · ${paymentLabel(input.paymentMode)}`,
    input.paymentRef ? `Reference ${input.paymentRef}` : "",
    "",
    ...input.items.map((item) => `${item.qty} x ${item.name} — ${inr(item.price * item.qty)}`),
    "",
    `Subtotal ${inr(input.subtotal)}`,
    `Delivery ${inr(input.deliveryCharge)}`,
    `Total ${inr(input.total)}`,
    "",
    `UPI ${details.upi}`,
    details.address,
  ];
  return lines.filter((line) => line !== "").join("\n");
}
