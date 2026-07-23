import Image from "next/image";
import Link from "next/link";
import { looks } from "@/lib/mock-data";
import { formatPrice } from "@/lib/site-config";

export default function LooksPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[32px] border border-black/10 bg-[#efe9de] p-6 sm:p-8 lg:p-10">
        <p className="text-sm uppercase tracking-[0.28em] text-black/55">Get the Look</p>
        <h1 className="mt-2 text-3xl font-semibold text-black sm:text-4xl">Complete outfits</h1>
        <p className="mt-3 max-w-2xl text-sm text-black/70">
          Build stylish, affordable looks that feel cohesive from top to bottom — no overthinking needed.
        </p>
      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-2">
        {looks.map((look) => (
          <article key={look.id} className="overflow-hidden rounded-[30px] border border-black/10 bg-white shadow-[0_12px_42px_-18px_rgba(0,0,0,0.24)]">
            <div className="relative h-80">
              <Image
                src={look.image}
                alt={look.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-semibold text-black">{look.name}</h2>
                <span className="rounded-full bg-[#efe9de] px-3 py-1 text-xs uppercase tracking-[0.22em] text-black/65">
                  {look.styleType}
                </span>
              </div>
              <p className="text-sm text-black/70">Total estimated price: {formatPrice(look.totalPrice)}</p>
              <ul className="space-y-2 text-sm text-black/70">
                {look.items.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3 border-b border-black/5 pb-2 last:border-none last:pb-0">
                    <span>{item.name}</span>
                    <span>{formatPrice(item.price)}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/fashion"
                className="inline-flex items-center rounded-full bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                Explore Look
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
