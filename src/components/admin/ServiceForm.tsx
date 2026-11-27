"use client";

import { useFormState, useFormStatus } from "react-dom";
import { saveService } from "@/lib/actions/services";

type ServiceRecord = {
  id: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
};

function Submit({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return <button className="btn-blaze" disabled={pending}>{pending ? "Saving…" : editing ? "Save service" : "Add service"}</button>;
}

export function ServiceForm({ service }: { service?: ServiceRecord }) {
  const [state, action] = useFormState(saveService, { error: undefined });
  return (
    <form action={action} className="grid max-w-xl gap-4">
      <input type="hidden" name="id" value={service?.id ?? ""} />
      {state.error ? <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{state.error}</p> : null}
      <label className="text-sm">
        Name
        <input name="name" required defaultValue={service?.name} className="field mt-2" placeholder="6-month service" />
      </label>
      <label className="text-sm">
        Price in rupees
        <input name="price" type="number" min={0} required defaultValue={service?.price ?? 0} className="field mt-2" />
        <span className="mt-1 block text-xs text-neutral-500">Use 0 when the workshop includes it.</span>
      </label>
      <label className="text-sm">
        What the rider gets
        <textarea name="description" rows={3} defaultValue={service?.description} className="field mt-2" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={service?.active ?? true} />
        Available to attach to cycles
      </label>
      <Submit editing={Boolean(service)} />
    </form>
  );
}
