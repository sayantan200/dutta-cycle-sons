"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-4xl uppercase text-white">Something slipped</h1>
      <p className="mt-3 text-sm text-neutral-400">The page did not finish loading. Try it once more.</p>
      <button type="button" className="btn-blaze mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
