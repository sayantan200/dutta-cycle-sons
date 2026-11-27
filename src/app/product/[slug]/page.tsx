import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { CyclePurchase } from "@/components/CyclePurchase";
import { SpinStage } from "@/components/SpinStage";
import { authOptions, googleEnabled } from "@/lib/auth";
import { categoryLabel, spinFrames, toProduct } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { EMI_MIN, inr } from "@/lib/money";

type Params = { params: { slug: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!product) return { title: "Cycle" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: Params) {
  const row = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { offers: { include: { service: true } } },
  });
  if (!row) notFound();
  const product = toProduct(row);
  const session = await getServerSession(authOptions);
  const admin = session?.user?.role === "admin";
  const services = row.offers
    .map((offer) => offer.service)
    .filter((service) => service.active)
    .map((service) => ({
      id: service.id,
      name: service.name,
      price: service.price,
      description: service.description,
    }));

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <SpinStage frames={spinFrames(product)} videoUrl={product.videoUrl} name={product.name} />
        {product.frames360.length < 2 ? (
          <p className="mt-3 text-xs text-neutral-500">
            A full spin appears here once the shop desk adds 360° frames to this cycle.
          </p>
        ) : null}
      </div>
      <div className="lg:col-span-5">
        <Link href={`/shop?cat=${product.category}`} className="text-xs font-bold uppercase tracking-[0.18em] text-blaze">
          {categoryLabel(product.category)}
          {product.subCategory ? ` · ${product.subCategory}` : ""}
        </Link>
        <h1 className="mt-3 font-display text-5xl uppercase leading-[0.95] text-white">{product.name}</h1>
        <p className="mt-4 font-display text-4xl text-white">{inr(product.price)}</p>
        <p className="mt-4 text-sm leading-relaxed text-neutral-300">{product.description}</p>
        <ul className="mt-6 space-y-2">
          {product.specs.map((spec) => (
            <li key={spec} className="rounded-xl border border-white/10 bg-charcoal px-3 py-2 text-sm text-neutral-200">
              {spec}
            </li>
          ))}
        </ul>
        {product.price >= EMI_MIN ? (
          <p className="mt-4 text-xs text-neutral-400">Bank EMI can be requested on this cycle.</p>
        ) : null}
        {admin ? (
          <Link href={`/admin/cycles/${product.id}`} className="btn-blaze mt-6">
            Edit in the shop desk
          </Link>
        ) : (
          <CyclePurchase slug={product.slug} inStock={product.inStock} googleEnabled={googleEnabled} services={services} />
        )}
        <p className="mt-3 text-xs leading-relaxed text-neutral-500">
          {admin
            ? "Riders add this to their own list from here. Price, video, and services are changed in the shop desk."
            : product.inStock
              ? "Adding asks you to sign in with Google if you have not already. The cycle then sits on your list until you pay."
              : "This one is off the floor."}
        </p>
      </div>
    </div>
  );
}
