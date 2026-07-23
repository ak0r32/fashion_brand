import Link from "next/link";
import { ProductCard } from "@/components/ui/product-card";
import { getPublishedProducts } from "@/lib/products/queries";

const categoryOptions = ["All", "Casual", "Streetwear", "Formal", "Traditional", "Accessories", "Other"];
const genderOptions = ["All", "Men", "Women", "Unisex"];
const priceOptions = ["All", "Under ₹299", "Under ₹499", "Under ₹999", "Under ₹1499"];

function getPriceCap(value: string | undefined) {
  if (value === "under-299") return 299;
  if (value === "under-499") return 499;
  if (value === "under-999") return 999;
  if (value === "under-1499") return 1499;
  return undefined;
}

type FashionPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function FashionPage({ searchParams }: FashionPageProps) {
  const params = (await searchParams) ?? {};
  const search = String(params.search ?? "").trim().toLowerCase();
  const category = String(params.category ?? "All");
  const gender = String(params.gender ?? "All");
  const sort = String(params.sort ?? "featured");
  const priceFilter = String(params.price ?? "All");
  const priceCap = getPriceCap(priceFilter.toLowerCase().replace(/\s+/g, "-"));

  const fashionItems = await getPublishedProducts();

  let filteredItems = fashionItems.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search) ||
      item.description.toLowerCase().includes(search) ||
      item.tags.join(" ").toLowerCase().includes(search);

    const matchesCategory = category === "All" || item.category === category;
    const matchesGender = gender === "All" || item.gender === gender;
    const matchesPrice = priceCap === undefined || item.price < priceCap;

    return matchesSearch && matchesCategory && matchesGender && matchesPrice;
  });

  // `fashionItems` already arrives newest-first from the database.
  filteredItems = [...filteredItems].sort((a, b) => {
    if (sort === "low-high") return a.price - b.price;
    if (sort === "high-low") return b.price - a.price;
    if (sort === "newest") return 0;
    return Number(b.featured) - Number(a.featured);
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="rounded-[32px] border border-black/10 bg-[#efe9de] p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-black/55">Discover</p>
            <h1 className="mt-2 text-3xl font-semibold text-black sm:text-4xl">Fashion discovery</h1>
            <p className="mt-3 max-w-lg text-sm text-black/70">
              Explore confident everyday style from thoughtful basics to trend-led picks at affordable price points.
            </p>
          </div>
          <form method="get" className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <input
              name="search"
              defaultValue={search}
              placeholder="Search style, category, or tag"
              className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black md:col-span-2 xl:col-span-4"
            />
            <select name="category" defaultValue={category} className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm">
              {categoryOptions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select name="gender" defaultValue={gender} className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm">
              {genderOptions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select name="price" defaultValue={priceFilter} className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm">
              {priceOptions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <select name="sort" defaultValue={sort} className="rounded-full border border-black/10 bg-white px-4 py-3 text-sm md:col-span-2 xl:col-span-4">
              <option value="featured">Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
            <button className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800 md:col-span-2 xl:col-span-4">
              Apply Filters
            </button>
          </form>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-sm text-black/60">Showing {filteredItems.length} styles</p>
          <Link href="/looks" className="text-sm text-black/70 hover:text-black">
            Browse complete looks
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
