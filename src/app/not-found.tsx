import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="font-display text-6xl text-blaze">404</p>
      <h1 className="mt-3 font-display text-4xl uppercase text-white">Off the floor</h1>
      <p className="mt-3 text-sm text-neutral-400">That page is not in the shop.</p>
      <Link href="/shop" className="btn-blaze mt-6">Back to the floor</Link>
    </div>
  );
}
