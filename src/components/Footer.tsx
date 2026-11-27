import Link from "next/link";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl tracking-wide text-white">DUTTA CYCLE &amp; SONS</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-neutral-400">
            Look through the floor, sign in with Google when a cycle should go on your list, then pay. The bill follows the payment.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">Floor</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-neutral-300">
            {PRODUCT_CATEGORIES.map((category) => (
              <Link key={category.id} href={`/shop?cat=${category.id}`} className="hover:text-white">
                {category.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">Desk</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-neutral-300">
            <Link href="/track" className="hover:text-white">Track an order</Link>
            <Link href="/account" className="hover:text-white">Your account</Link>
            <Link href="/admin" className="hover:text-white">Shop desk</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
