import Link from "next/link";
import { AddToListButton } from "@/components/AddToListButton";
import { categoryLabel, type ProductView } from "@/lib/catalog";
import { inr } from "@/lib/money";

export function ProductCard({
  product,
  googleEnabled,
  admin = false,
}: {
  product: ProductView;
  googleEnabled: boolean;
  admin?: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-charcoal transition hover:border-blaze/40">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-carbon">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-obsidian/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blaze">
            {product.badge}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
          {categoryLabel(product.category)}
          {product.subCategory ? ` · ${product.subCategory}` : ""}
        </p>
        <Link href={`/product/${product.slug}`} className="font-display text-2xl uppercase leading-none text-white">
          {product.name}
        </Link>
        <p className="text-sm text-neutral-400">{product.specs.slice(0, 2).join(" · ")}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <p className="text-lg font-semibold text-white">{inr(product.price)}</p>
        </div>
        {admin ? (
          <Link href={`/admin/cycles/${product.id}`} className="btn-blaze w-full">
            Edit
          </Link>
        ) : (
          <AddToListButton slug={product.slug} inStock={product.inStock} googleEnabled={googleEnabled} />
        )}
      </div>
    </article>
  );
}
