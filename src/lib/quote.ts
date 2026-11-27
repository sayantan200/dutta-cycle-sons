export type QuoteLine = {
  productId: string;
  name: string;
  qty: number;
  price: number;
  kind: "cycle" | "service";
};

type Offer = {
  service: { id: string; name: string; price: number; active: boolean };
};

export type QuotableItem = {
  qty: number;
  productId: string;
  selectedServices: string;
  product: {
    name: string;
    price: number;
    offers: Offer[];
  };
};

export function parseServiceIds(raw: string | null | undefined) {
  try {
    const value = JSON.parse(raw || "[]") as unknown;
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function quoteCart(items: QuotableItem[]) {
  const lines: QuoteLine[] = [];
  for (const item of items) {
    const picked = new Set(parseServiceIds(item.selectedServices));
    lines.push({
      productId: item.productId,
      name: item.product.name,
      qty: item.qty,
      price: item.product.price,
      kind: "cycle",
    });
    for (const offer of item.product.offers) {
      const service = offer.service;
      if (!service.active || !picked.has(service.id)) continue;
      lines.push({
        productId: item.productId,
        name: service.name,
        qty: item.qty,
        price: service.price,
        kind: "service",
      });
    }
  }
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  return { lines, subtotal };
}
