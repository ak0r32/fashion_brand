import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FashionItem } from "@/lib/mock-data";
import { formatPrice } from "@/lib/site-config";

export function ProductCard({ item }: { item: FashionItem }) {
  return (
    <article className="group overflow-hidden rounded-[28px] border border-black/10 bg-white shadow-[0_10px_40px_-20px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_-20px_rgba(0,0,0,0.35)]">
      <div className="relative h-72 overflow-hidden">
        <Image
          src={item.images[0]}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-black uppercase">
          {item.discount}
        </span>
      </div>
      <div className="space-y-4 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-black/55">
            <span>{item.category}</span>
            <span>{item.gender}</span>
          </div>
          <h3 className="text-lg font-semibold text-black">{item.name}</h3>
          <div className="flex items-center gap-3 text-sm text-black/70">
            <span className="font-semibold text-black">{formatPrice(item.price)}</span>
            <span className="line-through">{formatPrice(item.originalPrice)}</span>
          </div>
        </div>
        <Link
          href={`/fashion/${item.slug}`}
          className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white"
        >
          View Details
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
