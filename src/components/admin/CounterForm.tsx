"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState } from "react";
import { createCounterBill } from "@/lib/actions/counter";
import { inr } from "@/lib/money";

type CatalogService = { id: string; name: string; price: number };
type CatalogCycle = { id: string; name: string; sellingPrice: number; services: CatalogService[] };
type Line = { key: string; productId: string; qty: number; serviceIds: string[] };

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn-blaze" disabled={pending}>{pending ? "Writing the bill…" : "Create bill"}</button>;
}

export function CounterForm({ catalog }: { catalog: CatalogCycle[] }) {
  const [state, action] = useFormState(createCounterBill, { error: undefined });
  const [channel, setChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [lines, setLines] = useState<Line[]>([
    { key: "line-1", productId: catalog[0]?.id ?? "", qty: 1, serviceIds: [] },
  ]);

  function update(key: string, patch: Partial<Line>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  const total = lines.reduce((sum, line) => {
    const cycle = catalog.find((item) => item.id === line.productId);
    if (!cycle) return sum;
    const services = cycle.services.filter((service) => line.serviceIds.includes(service.id));
    return sum + (cycle.sellingPrice + services.reduce((inner, service) => inner + service.price, 0)) * line.qty;
  }, 0);

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-5">
      <input type="hidden" name="lineCount" value={lines.length} />
      <div className="space-y-4 lg:col-span-3">
        {state.error ? <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{state.error}</p> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            Customer name
            <input name="customerName" required className="field mt-2" />
          </label>
          <label className="text-sm">
            Mobile number
            <input name="phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" className="field mt-2" placeholder="10-digit mobile" />
          </label>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">Send the bill</legend>
          <label className="flex gap-2 text-sm">
            <input type="radio" name="channel" value="whatsapp" checked={channel === "whatsapp"} onChange={() => setChannel("whatsapp")} />
            WhatsApp to that number
          </label>
          <label className="flex gap-2 text-sm">
            <input type="radio" name="channel" value="email" checked={channel === "email"} onChange={() => setChannel("email")} />
            Email
          </label>
          {channel === "email" ? (
            <input name="email" type="email" required className="field" placeholder="customer@email.com" />
          ) : (
            <input type="hidden" name="email" value="" />
          )}
        </fieldset>

        {lines.map((line, index) => {
          const cycle = catalog.find((item) => item.id === line.productId);
          return (
            <fieldset key={line.key} className="panel space-y-3 p-4">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Cycle {index + 1}</legend>
                {lines.length > 1 ? (
                  <button type="button" className="text-xs text-neutral-400" onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}>
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-sm sm:col-span-2">
                  Cycle
                  <select
                    name={`line-${index}-product`}
                    value={line.productId}
                    onChange={(event) => update(line.key, { productId: event.target.value, serviceIds: [] })}
                    className="field mt-2"
                  >
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>{item.name} · {inr(item.sellingPrice)}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  Qty
                  <input
                    name={`line-${index}-qty`}
                    type="number"
                    min={1}
                    max={20}
                    value={line.qty}
                    onChange={(event) => update(line.key, { qty: Number(event.target.value) })}
                    className="field mt-2"
                  />
                </label>
              </div>
              {cycle?.services.length ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {cycle.services.map((service) => (
                    <label key={service.id} className="flex gap-2 text-sm">
                      <input
                        type="checkbox"
                        name={`line-${index}-service`}
                        value={service.id}
                        checked={line.serviceIds.includes(service.id)}
                        onChange={(event) => {
                          const serviceIds = event.target.checked
                            ? [...line.serviceIds, service.id]
                            : line.serviceIds.filter((id) => id !== service.id);
                          update(line.key, { serviceIds });
                        }}
                      />
                      <span>{service.name} · {service.price === 0 ? "Included" : inr(service.price)}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-500">This cycle has no services attached.</p>
              )}
            </fieldset>
          );
        })}
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setLines((current) => [...current, { key: `line-${Date.now()}`, productId: catalog[0]?.id ?? "", qty: 1, serviceIds: [] }])}
        >
          Add another cycle
        </button>
      </div>
      <aside className="panel h-fit p-5 lg:col-span-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">Counter total</p>
        <p className="mt-2 font-display text-4xl text-white">{inr(total)}</p>
        <p className="mt-3 text-xs leading-relaxed text-neutral-400">
          WhatsApp opens a chat to their number with the bill ready to send. Email sends it when mail is connected.
        </p>
        <div className="mt-5">
          <Submit />
        </div>
      </aside>
    </form>
  );
}
