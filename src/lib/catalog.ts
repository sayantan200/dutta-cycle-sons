import type { Product } from "@prisma/client";

export const PRODUCT_CATEGORIES = [
  { id: "mtb", label: "Mountain" },
  { id: "road", label: "Road" },
  { id: "ebike", label: "E-Bikes" },
  { id: "kids", label: "Kids" },
  { id: "accessories", label: "Accessories" },
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]["id"];

export type ProductView = {
  id: string;
  slug: string;
  name: string;
  category: string;
  subCategory: string | null;
  price: number;
  basePrice: number;
  badge: string | null;
  accent: string;
  description: string;
  specs: string[];
  imageUrl: string;
  gallery: string[];
  frames360: string[];
  videoUrl: string | null;
  inStock: boolean;
};

export function categoryLabel(id: string) {
  return PRODUCT_CATEGORIES.find((item) => item.id === id)?.label ?? id;
}

export function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "cycle";
}

function parseList(raw: string) {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function toProduct(row: Product): ProductView {
  const gallery = parseList(row.gallery);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    subCategory: row.subCategory,
    price: row.price,
    basePrice: row.basePrice,
    badge: row.badge,
    accent: row.accent,
    description: row.description,
    specs: parseList(row.specs),
    imageUrl: row.imageUrl,
    gallery: gallery.length ? gallery : [row.imageUrl],
    frames360: parseList(row.frames360),
    videoUrl: row.videoUrl,
    inStock: row.inStock,
  };
}

export function spinFrames(product: ProductView) {
  if (product.frames360.length > 1) return product.frames360;
  if (product.gallery.length > 1) return product.gallery;
  return [product.imageUrl];
}
