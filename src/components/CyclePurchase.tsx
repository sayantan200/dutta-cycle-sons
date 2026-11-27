"use client";

import { useState } from "react";
import { AddToListButton } from "@/components/AddToListButton";
import { inr } from "@/lib/money";

type Offer = { id: string; name: string; price: number; description: string };

export function CyclePurchase({
  slug,
  inStock,
  googleEnabled,
  services,
}: {
  slug: string;
  inStock: boolean;
  googleEnabled: boolean;
  services: Offer[];
}) {
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="mt-6 space-y-3">
      {services.length ? (
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">Workshop services</legend>
          <div className="mt-2 space-y-2">
            {services.map((service) => (
              <label key={service.id} className="flex gap-3 rounded-xl border border-white/10 px-3 py-2 text-sm">
                <input type="checkbox" checked={selected.includes(service.id)} onChange={() => toggle(service.id)} />
                <span>
                  <span className="block text-white">{service.name}</span>
                  <span className="text-xs text-neutral-400">
                    {service.price === 0 ? "Included" : inr(service.price)}
                    {service.description ? ` · ${service.description}` : ""}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <AddToListButton slug={slug} inStock={inStock} googleEnabled={googleEnabled} serviceIds={selected} />
    </div>
  );
}
