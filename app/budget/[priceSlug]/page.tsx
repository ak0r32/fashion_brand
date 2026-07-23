import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ui/product-card";
import { fashionItems } from "@/lib/mock-data";

const budgetRoutes = [
  { slug: "under-299", label: "Under ₹299", cap: 299 },
  { slug: "under-499", label: "Under ₹499", cap: 499 },
  { slug: "under-999", label: "Under ₹999", cap: 999 },
  { slug: "under-1499", label: "Under ₹1499", cap: 1499 },
];

export function generateStaticParams() {
  return budgetRoutes.map((route) => ({ priceSlug: route.slug }));
}

export default async function BudgetPage({ params }: { params: Promise<{ priceSlug: string }> }) {
  const { priceSlug } = await params;
  const selectedRoute = budgetRoutes.find((route) => route.slug === priceSlug);

  if (!selectedRoute) {
    notFound();
  }

  const filteredItems = fashionItems.filter((item) => item.price < selectedRoute.cap);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[30px] border border-black/10 bg-[#efe9de] p-6 sm:p-8 lg:p-10">
        <p className="text-sm uppercase tracking-[0.28em] text-black/55">Budget Fashion</p>
        <h1 className="mt-2 text-3xl font-semibold text-black sm:text-4xl">{selectedRoute.label}</h1>
        <p className="mt-3 max-w-2xl text-sm text-black/70">
          Affordable style-focused edits with premium presentation, curated for budget-conscious discovery.
        </p>
      </section>

      <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredItems.map((item) => (
          <ProductCard key={item.slug} item={item} />
        ))}
      </section>
    </main>
  );
}
