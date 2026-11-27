"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToList } from "@/lib/actions";

export function AddToListButton({
  slug,
  inStock,
  googleEnabled,
  serviceIds = [],
  className = "",
}: {
  slug: string;
  inStock: boolean;
  googleEnabled: boolean;
  serviceIds?: string[];
  className?: string;
}) {
  const { status } = useSession();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onAdd() {
    if (!inStock || pending) return;
    if (status !== "authenticated") {
      const callbackUrl = `/api/cart/claim?slug=${encodeURIComponent(slug)}&services=${encodeURIComponent(serviceIds.join(","))}`;
      if (googleEnabled) {
        await signIn("google", { callbackUrl });
        return;
      }
      window.location.assign(`/signin?next=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    setPending(true);
    setMessage("");
    const name = await addToList(slug, serviceIds);
    setPending(false);
    if (!name) {
      setMessage("That cycle is no longer on the floor.");
      return;
    }
    setMessage("Added to your list.");
    router.refresh();
  }

  return (
    <div className={className}>
      <button type="button" className="btn-blaze w-full" disabled={!inStock || pending || status === "loading"} onClick={onAdd}>
        {!inStock ? "Out of stock" : pending ? "Adding…" : status === "authenticated" ? "Add to my list" : "Sign in & add"}
      </button>
      {message ? (
        <p className="mt-2 text-center text-xs text-neutral-300" aria-live="polite">
          {message}{" "}
          {message.startsWith("Added") ? (
            <a href="/list" className="font-semibold text-blaze">
              View list
            </a>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
