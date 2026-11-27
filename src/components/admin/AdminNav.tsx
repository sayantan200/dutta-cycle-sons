"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Overview"],
  ["/admin/cycles", "Cycles"],
  ["/admin/services", "Services"],
  ["/admin/sales", "Sales"],
  ["/admin/counter", "Counter bill"],
  ["/admin/orders", "Online orders"],
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="mt-4 flex flex-wrap gap-2">
      {LINKS.map(([href, label]) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`rounded-xl px-3 py-2 text-sm font-semibold ${active ? "bg-amber-300 text-obsidian" : "border border-white/10 text-neutral-200 hover:border-amber-300/50"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
