"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { PRODUCT_CATEGORIES } from "@/lib/catalog";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header({
  cartCount,
  signedIn,
  isAdmin,
  name,
}: {
  cartCount: number;
  signedIn: boolean;
  isAdmin: boolean;
  name?: string | null;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-obsidian/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blaze/40 bg-blaze/15 text-blaze">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="5.5" cy="17.5" r="3.5" />
              <circle cx="18.5" cy="17.5" r="3.5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
            </svg>
          </span>
          <span>
            <span className="block font-display text-base leading-none tracking-wide text-white sm:text-lg">DUTTA CYCLE &amp; SONS</span>
            <span className="mt-1 hidden text-[10px] uppercase tracking-[0.18em] text-neutral-500 sm:block">Estd. 1982 · Cycles &amp; e-bikes</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/shop?cat=${category.id}`}
              className="rounded-xl px-3 py-2 text-sm font-medium text-neutral-300 transition hover:bg-white/5 hover:text-white"
            >
              {category.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {signedIn ? (
            <>
              <Link href={isAdmin ? "/admin" : "/account"} className="hidden text-sm font-semibold text-neutral-300 hover:text-white md:inline">
                {isAdmin ? "Admin" : name?.split(" ")[0] || "Account"}
              </Link>
              <button
                type="button"
                className="hidden rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-neutral-200 hover:border-white/40 hover:text-white md:inline-flex"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link href="/signin" className="hidden text-sm font-semibold text-neutral-300 hover:text-white md:inline">
              Sign in
            </Link>
          )}
          {isAdmin ? (
            <Link href="/admin" className="hidden rounded-xl border border-amber-400/30 px-3 py-2 text-xs font-semibold text-amber-200 sm:inline-flex">
              Shop desk
            </Link>
          ) : null}
          <ThemeToggle className="rounded-xl border border-white/10 px-2.5 py-2 text-xs font-semibold text-neutral-200 sm:px-3" />
          <Link href="/track" className="hidden rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-200 md:inline-flex">
            Track
          </Link>
          {isAdmin ? (
            <Link href="/admin/cycles/new" className="inline-flex items-center gap-2 rounded-xl bg-blaze px-3.5 py-2.5 text-xs font-bold text-white shadow-blaze sm:text-sm">
              Add a cycle
            </Link>
          ) : (
            <Link
              href={signedIn ? "/list" : "/signin?next=/list"}
              className="inline-flex items-center gap-2 rounded-xl bg-blaze px-3.5 py-2.5 text-xs font-bold text-white shadow-blaze sm:text-sm"
            >
              My list
              <span className="rounded-full bg-obsidian px-1.5 py-0.5 text-[11px] text-blaze">{cartCount}</span>
            </Link>
          )}
          <button
            type="button"
            className="rounded-xl border border-white/10 p-2.5 text-neutral-200 lg:hidden"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen((value) => !value)}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <div className="space-y-2 border-t border-white/10 bg-charcoal px-4 py-4 lg:hidden">
          {PRODUCT_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/shop?cat=${category.id}`}
              onClick={() => setOpen(false)}
              className="block rounded-xl bg-obsidian px-3 py-2.5 text-sm text-neutral-100"
            >
              {category.label}
            </Link>
          ))}
          <Link href="/track" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm text-blaze">
            Track an order
          </Link>
          {signedIn ? (
            <Link href="/account" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm">
              {name || "Account"}
            </Link>
          ) : (
            <Link href="/signin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm">
              Sign in with Google
            </Link>
          )}
          {isAdmin ? (
            <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm text-amber-200">
              Shop desk
            </Link>
          ) : null}
          {signedIn ? (
            <button
              type="button"
              className="w-full rounded-xl border border-white/15 px-3 py-2.5 text-left text-sm font-semibold text-white"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
