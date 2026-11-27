"use client";

import { deleteProduct } from "@/lib/actions";

export function DeleteProductButton({ id }: { id: string }) {
  return (
    <form action={deleteProduct}>
      <input type="hidden" name="id" value={id} />
      <button
        className="text-sm font-semibold text-red-300"
        onClick={(event) => {
          if (!confirm("Remove this cycle from the floor?")) event.preventDefault();
        }}
      >
        Remove from the floor
      </button>
    </form>
  );
}
