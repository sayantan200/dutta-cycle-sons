"use client";

import { signOut } from "next-auth/react";

export function SignOutControl() {
  return (
    <button type="button" className="btn-ghost" onClick={() => signOut({ callbackUrl: "/" })}>
      Sign out
    </button>
  );
}
