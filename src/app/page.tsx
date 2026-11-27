import Link from "next/link";
import { getServerSession } from "next-auth";
import { ProductCard } from "@/components/ProductCard";
import { SpinStage } from "@/components/SpinStage";
import { authOptions, googleEnabled } from "@/lib/auth";
import { categoryLabel, spinFrames, toProduct, type ProductView, PRODUCT_CATEGORIES } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { inr } from "@/lib/money";

const featuredSlugs = ["mtb-1", "road-1", "ebike-2", "kids-2"];
const ribbon = ["Mountain", "Road", "E-bikes", "Kids", "Accessories", "UPI", "EMI above ₹6,000", "Workshop assembly", "Bill to your Gmail"];

export default async function HomePage() {
  const products = (await prisma.product.findMany()).map(toProduct);
  const featured = featuredSlugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is ProductView => Boolean(product));
  const flagship = products.find((product) => product.slug === "mtb-1") ?? featured[0];
  const gear = products.filter((product) => product.category === "accessories").slice(0, 4);
  const session = await getServerSession(authOptions);
  const admin = session?.user?.role === "admin";

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-80" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-obsidian via-obsidian/80 to-blaze/20" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-blaze/40 bg-charcoal px-3 py-1.5 text-xs font-semibold text-neutral-200">
              <span className="h-2 w-2 rounded-full bg-blaze" />
              {products.length} cycles and parts on the floor
            </p>
            <h1 className="mt-6 font-display text-5xl uppercase leading-[0.9] text-white sm:text-7xl">
              Engineered for<br />
              <span className="text-blaze">every terrain.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300">
              Look through the mountain bikes, road cycles, e-bikes, and kids bikes. When one should be yours, sign in with Google. It lands on your list. Pay, and the bill is sent to that same email.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-blaze">Explore the floor</Link>
              <Link href="/shop?cat=accessories" className="btn-ghost">Rider gear</Link>
              <Link href="/track" className="btn-ghost">Track an order</Link>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
              {[
                ["₹0", "Pickup advance"],
                ["EMI", "Above ₹6,000"],
                ["Gmail", "Bill after payment"],
              ].map(([title, copy]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-charcoal/80 p-3">
                  <div className="font-display text-2xl text-white">{title}</div>
                  <div className="text-[11px] text-neutral-400">{copy}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="panel overflow-hidden p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full border border-blaze/40 bg-blaze/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blaze">
                  Floor reel
                </span>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-carbon">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster="https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=1200&q=80"
                  className="h-full w-full object-cover"
                >
                  <source src="https://assets.mixkit.co/videos/preview/mixkit-cyclist-riding-a-mountain-bike-through-a-forest-42264-large.mp4" type="video/mp4" />
                </video>
              </div>
              {flagship ? (
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-xl uppercase text-white">{flagship.name}</p>
                    <p className="text-sm text-neutral-400">{inr(flagship.price)}</p>
                  </div>
                  <Link href={`/product/${flagship.slug}`} className="text-sm font-bold text-blaze">
                    Open the cycle
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b border-white/10 py-3">
        <div className="marquee flex gap-10 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-500">
          {[...ribbon, ...ribbon].map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">On the floor</p>
            <h2 className="mt-2 font-display text-4xl uppercase text-white sm:text-5xl">Start with these.</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRODUCT_CATEGORIES.map((category) => (
              <Link key={category.id} href={`/shop?cat=${category.id}`} className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:border-blaze/50 hover:text-white">
                {category.label}
              </Link>
            ))}
          </div>
        </div>
        {featured.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} googleEnabled={googleEnabled} admin={admin} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-neutral-400">The catalog is empty. Run the database seed, then refresh.</p>
        )}
      </section>

      {flagship ? (
        <section className="border-y border-white/10 bg-charcoal/40">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blaze">Studio</p>
              <h2 className="mt-2 font-display text-4xl uppercase text-white sm:text-5xl">Spin it before you commit.</h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-300">
                Drag across the frames. From the shop desk you can attach a full 360 set and an action video to any cycle — the same place you add a new bike.
              </p>
              <p className="mt-6 font-display text-3xl uppercase text-white">{flagship.name}</p>
              <p className="mt-2 text-sm text-neutral-400">{categoryLabel(flagship.category)} · {inr(flagship.price)}</p>
              <Link href={admin ? `/admin/cycles/${flagship.id}` : `/product/${flagship.slug}`} className="btn-blaze mt-6">
                {admin ? "Edit this cycle" : "See specs"}
              </Link>
            </div>
            <div className="lg:col-span-7">
              <SpinStage frames={spinFrames(flagship)} videoUrl={flagship.videoUrl} name={flagship.name} autoPlay />
            </div>
          </div>
        </section>
      ) : null}

      {gear.length ? (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-4xl uppercase text-white">Gear that rides with it.</h2>
            <Link href="/shop?cat=accessories" className="text-sm font-bold text-blaze">All accessories</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {gear.map((product) => (
              <ProductCard key={product.id} product={product} googleEnabled={googleEnabled} admin={admin} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <h2 className="font-display text-4xl uppercase text-white">How a cycle becomes yours.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            ["01", "Look", "The floor is open. No account needed to browse specs, frames, and video."],
            ["02", "Sign in", "Add a cycle and Google takes over. It is saved to your list."],
            ["03", "Pay", "UPI now, an EMI request, or pay at the counter on pickup."],
            ["04", "Bill", "Once the payment is in, the bill is sent to the email you signed in with."],
          ].map(([index, title, copy]) => (
            <li key={index} className="panel p-5">
              <p className="font-display text-3xl text-blaze">{index}</p>
              <h3 className="mt-3 font-display text-2xl uppercase text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{copy}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
