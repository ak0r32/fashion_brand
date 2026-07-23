import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ui/product-card";
import { LookCard } from "@/components/ui/look-card";
import { budgetCategories, categoryCards, looks } from "@/lib/mock-data";
import {
  getFeaturedProducts,
  getTrendingProducts,
} from "@/lib/products/queries";
import { formatPrice, siteConfig } from "@/lib/site-config";

export default async function Home() {
  const [trendingItems, featuredItems] = await Promise.all([
    getTrendingProducts(6),
    getFeaturedProducts(6),
  ]);

  return (
    <main className="bg-[#f8f5ef] text-black">
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-14">
        <div className="flex flex-col justify-center">
          <span className="mb-4 inline-flex w-fit rounded-full border border-black/10 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-black/65">
            {siteConfig.tagline}
          </span>
          <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.04em] text-black sm:text-5xl lg:text-6xl">
            Modern Style. Affordable Prices.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-black/70 sm:text-lg">
            Discover stylish outfits and fashion inspiration without breaking the
            bank.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/fashion"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Explore Fashion
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/budget/under-999"
              className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white"
            >
              Browse Under ₹999
            </Link>
          </div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden rounded-[30px] border border-black/10 bg-white shadow-[0_20px_60px_-30px_rgba(0,0,0,0.4)]">
          <Image
            src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80"
            alt="Editorial fashion portrait"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-black/55">
              Trending Now
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-black">
              Shop the buzz
            </h2>
          </div>
          <Link
            href="/fashion"
            className="text-sm text-black/70 hover:text-black"
          >
            See all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {trendingItems.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.28em] text-black/55">
            Fashion For Every Budget
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-black">
            Budget picks, premium feel
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {budgetCategories.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative overflow-hidden rounded-[28px] border border-black/10 bg-white"
            >
              <div className="relative h-72">
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-5 text-white">
                <p className="text-lg font-semibold">{item.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.28em] text-black/55">
            Categories
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-black">Shop by vibe</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCards.map((item) => (
            <Link
              key={item.label}
              href={`/fashion?category=${encodeURIComponent(item.label)}`}
              className="group relative overflow-hidden rounded-[24px] border border-black/10 bg-white"
            >
              <div className="relative h-44">
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4 text-sm font-medium text-black">{item.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.28em] text-black/55">
            Get the Look
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-black">
            Complete outfits on a budget
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {looks.slice(0, 3).map((look) => (
            <LookCard key={look.id} look={look} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[32px] border border-black/10 bg-[#efe9de]">
          <div className="grid lg:grid-cols-[1fr_1fr]">
            <div className="p-6 sm:p-10">
              <p className="text-sm uppercase tracking-[0.28em] text-black/55">
                Featured Collection
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-black">
                Classic Looks Under ₹999
              </h2>
              <p className="mt-4 max-w-lg text-sm text-black/70">
                Great style can start with practical pieces. Discover clean
                silhouettes, polished accessories, and everyday essentials that
                feel effortlessly premium.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {featuredItems.slice(0, 4).map((item) => (
                  <div key={item.slug} className="rounded-[22px] bg-white p-4">
                    <p className="text-sm font-semibold text-black">{item.name}</p>
                    <p className="mt-1 text-sm text-black/70">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative min-h-[400px]">
              <Image
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
                alt="Magazine-style fashion collection"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-6 px-4 py-14 text-center sm:px-6 lg:px-8">
        <h2 className="max-w-3xl text-3xl font-semibold text-black sm:text-4xl">
          Your Style Doesn&apos;t Need to Cost a Fortune.
        </h2>
        <Link
          href="/fashion"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Explore Affordable Fashion
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
