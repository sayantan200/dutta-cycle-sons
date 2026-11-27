"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";

export function SignInPanel({
  googleEnabled,
  demoEnabled,
  callbackUrl,
  adding,
  error,
}: {
  googleEnabled: boolean;
  demoEnabled: boolean;
  callbackUrl: string;
  adding: boolean;
  error?: string;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function enter(email: string, password: string, destination = callbackUrl) {
    setPending(true);
    setMessage("");
    const result = await signIn("credentials", { email, password, callbackUrl: destination, redirect: false });
    setPending(false);
    if (result?.error) {
      setMessage("Those workshop details were not accepted.");
      return;
    }
    window.location.assign(result?.url || destination);
  }

  return (
    <div className="panel mx-auto max-w-md p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Dutta Cycle &amp; Sons</p>
      <h1 className="mt-3 font-display text-4xl uppercase leading-none text-white">
        {adding ? "Sign in to keep this cycle." : "Sign in to your list."}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-neutral-400">
        {adding
          ? "Google brings you back here, and the cycle is added to your list."
          : "Browsing stays open. Sign in when you want a cycle saved to you."}
      </p>

      {error ? (
        <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          Google sign-in did not finish. Check the client id, secret, and the redirect URI in Google Cloud.
        </p>
      ) : null}

      <button
        type="button"
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-bold text-neutral-900 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!googleEnabled || pending}
        onClick={() => signIn("google", { callbackUrl })}
      >
        <span aria-hidden className="text-base font-black text-[#4285F4]">G</span>
        Continue with Google
      </button>
      {!googleEnabled ? (
        <p className="mt-3 text-xs leading-relaxed text-neutral-500">
          Google is not connected yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, then restart the server. Until then, use a workshop preview below.
        </p>
      ) : null}

      {demoEnabled ? (
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-500">Workshop preview</p>
          <div className="mt-3 grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                className="btn-ghost justify-between"
                disabled={pending}
                onClick={() =>
                  enter(
                    account.email,
                    account.password,
                    account.email.startsWith("admin@") && !adding ? "/admin" : callbackUrl,
                  )
                }
              >
                <span>{account.label}</span>
                <span className="text-[11px] text-neutral-500">{account.email}</span>
              </button>
            ))}
          </div>
          {message ? <p className="mt-3 text-sm text-red-200">{message}</p> : null}
          <p className="mt-3 text-xs text-neutral-500">Turn ALLOW_DEMO_LOGIN off before the shop is public. Riders should use Google.</p>
        </div>
      ) : null}
    </div>
  );
}
