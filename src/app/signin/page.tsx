import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { SignInPanel } from "@/components/SignInPanel";
import { authOptions, demoEnabled, googleEnabled } from "@/lib/auth";
import { safeCallback } from "@/lib/url";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: { next?: string; callbackUrl?: string; error?: string };
}) {
  const callbackUrl = safeCallback(searchParams.callbackUrl || searchParams.next);
  const session = await getServerSession(authOptions);
  if (session?.user?.id) redirect(callbackUrl);

  return (
    <div className="px-4 py-16">
      <SignInPanel
        googleEnabled={googleEnabled}
        demoEnabled={demoEnabled}
        callbackUrl={callbackUrl}
        adding={callbackUrl.includes("/api/cart/claim")}
        error={searchParams.error}
      />
    </div>
  );
}
