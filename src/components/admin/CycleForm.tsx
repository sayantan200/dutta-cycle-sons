"use client";

import { useFormState, useFormStatus } from "react-dom";
import { saveProduct } from "@/lib/actions";
import { PRODUCT_CATEGORIES, type ProductView } from "@/lib/catalog";
import { inr } from "@/lib/money";
import { useState } from "react";

type ServiceChoice = { id: string; name: string; price: number };

function Submit({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn-blaze" disabled={pending}>
      {pending ? "Saving…" : editing ? "Save cycle" : "Add to the floor"}
    </button>
  );
}

export function CycleForm({
  product,
  services,
  selectedServiceIds,
}: {
  product?: ProductView;
  services: ServiceChoice[];
  selectedServiceIds: string[];
}) {
  const [state, action] = useFormState(saveProduct, { error: undefined });
  const [basePrice, setBasePrice] = useState(product?.basePrice ?? 0);
  const [sellingPrice, setSellingPrice] = useState(product?.price ?? 0);
  const margin = sellingPrice - basePrice;

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      {state.error ? <p className="md:col-span-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{state.error}</p> : null}

      <label className="text-sm">
        Name
        <input name="name" required defaultValue={product?.name} className="field mt-2" />
      </label>
      <label className="text-sm">
        Category
        <select name="category" defaultValue={product?.category ?? "mtb"} className="field mt-2">
          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>{category.label}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Base price
        <input
          name="basePrice"
          type="number"
          min={0}
          required
          value={basePrice}
          onChange={(event) => setBasePrice(Number(event.target.value))}
          className="field mt-2"
        />
        <span className="mt-1 block text-xs text-neutral-500">What this cycle costs the shop.</span>
      </label>
      <label className="text-sm">
        Selling price
        <input
          name="sellingPrice"
          type="number"
          min={1}
          required
          value={sellingPrice}
          onChange={(event) => setSellingPrice(Number(event.target.value))}
          className="field mt-2"
        />
        <span className="mt-1 block text-xs text-neutral-500">What the rider pays. Margin {inr(Number.isFinite(margin) ? margin : 0)}.</span>
      </label>
      <label className="text-sm">
        Sub label
        <input name="subCategory" defaultValue={product?.subCategory ?? ""} className="field mt-2" placeholder="50-80 km range" />
      </label>
      <label className="text-sm">
        Badge
        <input name="badge" defaultValue={product?.badge ?? ""} className="field mt-2" placeholder="Best seller" />
      </label>
      <label className="text-sm md:col-span-2">
        Action video URL
        <input name="videoUrl" defaultValue={product?.videoUrl ?? ""} className="field mt-2" placeholder="https://…/ride.mp4" />
      </label>
      <label className="text-sm">
        Accent
        <input name="accent" type="color" defaultValue={product?.accent ?? "#FF5A1F"} className="mt-2 h-12 w-full rounded-xl bg-obsidian" />
      </label>
      <label className="flex items-end gap-2 text-sm">
        <input type="checkbox" name="inStock" defaultChecked={product?.inStock ?? true} />
        On the floor and available
      </label>
      <label className="text-sm md:col-span-2">
        Description
        <textarea name="description" rows={3} defaultValue={product?.description} className="field mt-2" />
      </label>
      <label className="text-sm md:col-span-2">
        Specs, one per line
        <textarea name="specs" rows={4} defaultValue={product?.specs.join("\n")} className="field mt-2" />
      </label>
      <label className="text-sm md:col-span-2">
        Main image URL
        <input name="imageUrl" required defaultValue={product?.imageUrl} className="field mt-2" placeholder="https://" />
      </label>
      <label className="text-sm md:col-span-2">
        Gallery URLs, one per line
        <textarea name="gallery" rows={3} defaultValue={product?.gallery.join("\n")} className="field mt-2" />
      </label>
      <label className="text-sm md:col-span-2">
        360° frame URLs, one per line, in spin order
        <textarea name="frames360" rows={4} defaultValue={product?.frames360.join("\n")} className="field mt-2" />
      </label>

      <fieldset className="md:col-span-2 rounded-2xl border border-white/10 p-4">
        <legend className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Services on this cycle</legend>
        <p className="mb-3 text-xs text-neutral-500">Tick only the services this cycle should offer. A different cycle can have a different set.</p>
        {services.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((service) => (
              <label key={service.id} className="flex items-start gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm">
                <input type="checkbox" name="serviceIds" value={service.id} defaultChecked={selectedServiceIds.includes(service.id)} />
                <span>
                  <span className="block text-white">{service.name}</span>
                  <span className="text-xs text-neutral-400">{service.price === 0 ? "Included" : inr(service.price)}</span>
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400">No services yet. Add them under Services, then come back and tick them here.</p>
        )}
      </fieldset>

      <div className="md:col-span-2">
        <Submit editing={Boolean(product)} />
      </div>
    </form>
  );
}
