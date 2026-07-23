import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ShareStyleButtons } from "@/components/share-style-buttons";
import { ProductCard } from "@/components/ui/product-card";
import { fashionItems } from "@/lib/mock-data";
import { formatPrice } from "@/lib/site-config";

export function generateStaticParams() {
  return fashionItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = fashionItems.find((item) => item.slug === slug);

  return {
    title: `STYLELITE — ${product?.name ?? "Fashion"}`,
    description: "Discover affordable fashion details, materials, style tags, and complete look inspiration.",
  };
}

export default async function FashionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = fashionItems.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const related = fashionItems
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .slice(0, 3);

  const estimatedLookPrice = product.price + 450 + 699;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {product.images.map((image, index) => (
              <div key={`${product.slug}-${index}`} className="relative h-80 overflow-hidden rounded-[28px] border border-black/10 bg-white">
                <Image
                  src={image}
                  alt={`${product.name} style ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-6 rounded-[30px] border border-black/10 bg-white p-6 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.25)]">
          <div className="space-y-4">
            <span className="inline-flex rounded-full bg-[#efe9de] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-black/70">
              {product.category}
            </span>
            <h1 className="text-3xl font-semibold text-black">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-black/70">
              <span className="text-lg font-semibold text-black">{formatPrice(product.price)}</span>
              <span className="line-through">{formatPrice(product.originalPrice)}</span>
              <span className="rounded-full bg-black px-3 py-1 text-white">{product.discount}</span>
            </div>
            <p className="text-sm leading-7 text-black/70">{product.description}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[20px] border border-black/10 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-black/40">Gender</p>
              <p className="mt-2 text-sm font-semibold text-black">{product.gender}</p>
            </div>
            <div className="rounded-[20px] border border-black/10 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-black/40">Material</p>
              <p className="mt-2 text-sm font-semibold text-black">{product.material}</p>
            </div>
            <div className="rounded-[20px] border border-black/10 p-4 sm:col-span-2">
              <p className="text-xs uppercase tracking-[0.22em] text-black/40">Available Sizes</p>
              <p className="mt-2 text-sm font-semibold text-black">{product.sizes.join(" • ")}</p>
            </div>
          </div>

          <div className="rounded-[20px] bg-[#f8f5ef] p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-black/40">Style Tags</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-black/10 px-3 py-1 text-xs text-black/70">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-[20px] bg-black px-4 py-3 text-white">
              <span className="text-sm">Estimated total look price</span>
              <span className="text-sm font-semibold">{formatPrice(estimatedLookPrice)}</span>
            </div>
            <a
              href={product.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Find Where to Buy
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-black/55">Why We Like This</p>
            <p className="text-sm leading-7 text-black/70">
              Simple, versatile, and easy to style for everyday wear — a clean fashion-forward pick that keeps your budget in check.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-black/55">Share This Style</p>
            <ShareStyleButtons slug={product.slug} />
          </div>
        </section>
      </div>

      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-black/55">Complete the Look</p>
            <h2 className="mt-2 text-3xl font-semibold text-black">Recommended styles</h2>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
