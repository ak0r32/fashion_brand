import Image from "next/image";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="space-y-5">
          <p className="text-sm uppercase tracking-[0.28em] text-black/55">About STYLELITE</p>
          <h1 className="text-3xl font-semibold text-black sm:text-4xl">Fashion should be accessible to everyone.</h1>
          <p className="text-sm leading-7 text-black/70">
            STYLELITE helps you discover modern, stylish, and affordable fashion without compromising on personal style. We focus on budget-friendly outfit ideas, trend-aware fashion inspiration, and editorial-ready looks that feel premium.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[22px] border border-black/10 bg-white p-4">
              <p className="text-sm font-semibold text-black">Affordable fashion</p>
              <p className="mt-1 text-sm text-black/70">Curated edits that feel polished, not overbuilt.</p>
            </div>
            <div className="rounded-[22px] border border-black/10 bg-white p-4">
              <p className="text-sm font-semibold text-black">Modern styling</p>
              <p className="mt-1 text-sm text-black/70">Current wardrobe inspiration with clear outfit logic.</p>
            </div>
            <div className="rounded-[22px] border border-black/10 bg-white p-4">
              <p className="text-sm font-semibold text-black">Fashion inspiration</p>
              <p className="mt-1 text-sm text-black/70">Visual discovery through editorial and lifestyle content.</p>
            </div>
            <div className="rounded-[22px] border border-black/10 bg-white p-4">
              <p className="text-sm font-semibold text-black">Budget-friendly outfits</p>
              <p className="mt-1 text-sm text-black/70">Pieces that make style feel approachable, practical, and exciting.</p>
            </div>
          </div>
        </div>
        <div className="relative min-h-[440px] overflow-hidden rounded-[30px]">
          <Image
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
            alt="Fashion portrait for the about description"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>
    </main>
  );
}
