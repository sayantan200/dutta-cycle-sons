export const EMI_MIN = 6000;
export const FREE_DELIVERY_MIN = 15000;
export const DELIVERY_FEE = 300;

export function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function deliveryCharge(subtotal: number, fulfillment: "pickup" | "delivery") {
  if (fulfillment === "pickup") return 0;
  return subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
}
