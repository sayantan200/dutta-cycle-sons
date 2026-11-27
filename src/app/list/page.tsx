import type { Metadata } from "next";
import Link from "next/link";
import { updateQty } from "@/lib/actions";
import { toProduct } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/money";
import { quoteCart } from "@/lib/quote";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My list" };

export default async function ListPage({ searchParams }: { searchParams: { added?: string } }) {
  const session = await requireUser();
  const rows = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    include: { product: { include: { offers: { include: { service: true } } } } },
    orderBy: { product: { name: "asc" } },
  });
  const subtotal = quoteCart(rows).subtotal;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Signed in as {session.user.email}</p>
      <h1 className="mt-2 font-display text-5xl uppercase text-white">My list</h1>
      {session.user.role === "admin" ? (
        <div className="panel mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <p className="max-w-xl text-sm text-neutral-300">
            This page is a customer’s shopping list. It is not where you add a cycle to the shop.
          </p>
          <Link href="/admin/cycles/new" className="btn-blaze">Add a cycle to the shop</Link>
        </div>
      ) : null}
      {searchParams.added ? <p className="mt-4 text-sm text-neutral-300">The cycle is on your list.</p> : null}

      {rows.length ? (
        <div className="mt-8 space-y-4">
          {rows.map((row) => {
            const product = toProduct(row.product);
            const extras = quoteCart([row]).lines.filter((line) => line.kind === "service");
            return (
              <article key={row.id} className="panel flex gap-4 p-4">
                <img src={product.imageUrl} alt="" className="h-24 w-24 rounded-2xl object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${product.slug}`} className="font-display text-2xl uppercase text-white">
                    {product.name}
                  </Link>
                  <p className="text-sm text-neutral-400">{inr(product.price)}</p>
                  {extras.length ? (
                    <p className="text-xs text-neutral-500">{extras.map((line) => line.name).join(" · ")}</p>
                  ) : null}
                  <div className="mt-3 flex items-center gap-2">
                    <form action={updateQty}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="qty" value={row.qty - 1} />
                      <button className="h-9 w-9 rounded-lg border border-white/15" aria-label="Remove one">−</button>
                    </form>
                    <span className="w-6 text-center text-sm">{row.qty}</span>
                    <form action={updateQty}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="qty" value={row.qty + 1} />
                      <button className="h-9 w-9 rounded-lg border border-white/15" aria-label="Add one">+</button>
                    </form>
                    <form action={updateQty}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="qty" value={0} />
                      <button className="ml-2 text-xs font-semibold text-neutral-400">Remove</button>
                    </form>
                  </div>
                </div>
                <p className="font-semibold">{inr(quoteCart([row]).subtotal)}</p>
              </article>
            );
          })}
          <div className="flex items-center justify-between pt-2">
            <p className="font-display text-3xl text-white">{inr(subtotal)}</p>
            <Link href="/checkout" className="btn-blaze">Pay</Link>
          </div>
        </div>
      ) : (
        <div className="panel mt-8 p-8">
          <p className="text-neutral-300">
            {session.user.role === "admin"
              ? "No customer items are saved on this list."
              : "Your list is empty. Walk the floor and add a cycle."}
          </p>
          {session.user.role === "admin" ? (
            <Link href="/admin/cycles/new" className="btn-blaze mt-5">Add a cycle to the shop</Link>
          ) : (
            <Link href="/shop" className="btn-blaze mt-5">Explore the floor</Link>
          )}
        </div>
      )}
    </div>
  );
}
