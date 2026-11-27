import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { ProductCard } from "@/components/ProductCard";
import { authOptions, googleEnabled } from "@/lib/auth";
import { PRODUCT_CATEGORIES, toProduct } from "@/lib/catalog";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "The floor" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { cat?: string; q?: string };
}) {
  const cat = PRODUCT_CATEGORIES.some((item) => item.id === searchParams.cat) ? searchParams.cat : "";
  const q = (searchParams.q || "").trim().toLowerCase();
  const rows = await prisma.product.findMany({
    where: cat ? { category: cat } : undefined,
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });
  const products = rows.map(toProduct).filter((product) => !q || product.name.toLowerCase().includes(q));
  const session = await getServerSession(authOptions);
  const admin = session?.user?.role === "admin";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Catalog</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">The floor</h1>
      {admin ? (
        <p className="mt-3 max-w-2xl text-sm text-neutral-400">
          This is what riders see. Edit any item from its card. Add a new cycle from the shop desk.
        </p>
      ) : null}
      <form action="/shop" className="mt-6 flex flex-wrap gap-2">
        {cat ? <input type="hidden" name="cat" value={cat} /> : null}
        <input name="q" defaultValue={searchParams.q || ""} placeholder="Search cycles" className="field max-w-sm" />
        <button className="btn-ghost">Search</button>
      </form>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/shop" className={`rounded-full px-4 py-2 text-sm font-semibold ${!cat ? "bg-blaze text-white" : "border border-white/10 text-neutral-300"}`}>
          All
        </Link>
        {PRODUCT_CATEGORIES.map((category) => (
          <Link
            key={category.id}
            href={`/shop?cat=${category.id}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${cat === category.id ? "bg-blaze text-white" : "border border-white/10 text-neutral-300"}`}
          >
            {category.label}
          </Link>
        ))}
      </div>
      {products.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} googleEnabled={googleEnabled} admin={admin} />
          ))}
        </div>
      ) : (
        <p className="mt-10 text-neutral-400">Nothing on the floor matches that.</p>
      )}
    </div>
  );
}
