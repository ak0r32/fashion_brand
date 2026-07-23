import Image from "next/image";
import Link from "next/link";
import type { Look } from "@/lib/mock-data";
import { formatPrice } from "@/lib/site-config";

export function LookCard({ look }: { look: Look }) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-black/10 bg-white shadow-[0_12px_40px_-18px_rgba(0,0,0,0.22)]">
      <div className="relative h-72">
        <Image
          src={look.image}
          alt={look.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-black">{look.name}</h3>
          <span className="text-sm text-black/60">{look.styleType}</span>
        </div>
        <p className="text-sm text-black/70">{formatPrice(look.totalPrice)} total</p>
        <ul className="space-y-1 text-sm text-black/60">
          {look.items.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-3">
              <span>{item.name}</span>
              <span>{formatPrice(item.price)}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/looks"
          className="inline-flex w-full items-center justify-center rounded-full bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Explore Look
        </Link>
      </div>
    </article>
  );
}
