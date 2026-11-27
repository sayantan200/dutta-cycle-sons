import { randomBytes } from "crypto";

export const ORDER_STATUSES = [
  "reserved",
  "emi_pending",
  "paid",
  "assembling",
  "ready",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const LABELS: Record<string, string> = {
  reserved: "Reserved — pay at the shop",
  emi_pending: "EMI request received",
  paid: "Paid — bill issued",
  assembling: "In the workshop",
  ready: "Ready for pickup",
  dispatched: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function statusLabel(status: string) {
  return LABELS[status] ?? status;
}

export function paymentLabel(mode: string) {
  if (mode === "upi") return "UPI";
  if (mode === "emi") return "Bank EMI";
  if (mode === "pickup") return "Pay at the shop";
  if (mode === "counter") return "Paid at the counter";
  return mode;
}

export function fulfillmentLabel(value: string) {
  if (value === "pickup") return "Store pickup";
  if (value === "delivery") return "Home delivery";
  if (value === "counter") return "Sold at the counter";
  return value;
}

export const SOLD_STATUSES = ["paid", "assembling", "ready", "dispatched", "delivered"] as const;

export function makeOrderId() {
  const year = new Date().getFullYear();
  return `DCS-${year}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function trackStep(status: string) {
  switch (status) {
    case "paid":
      return 1;
    case "assembling":
      return 2;
    case "ready":
    case "dispatched":
      return 3;
    case "delivered":
      return 4;
    case "cancelled":
      return -1;
    default:
      return 0;
  }
}
