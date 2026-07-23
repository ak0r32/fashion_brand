import Link from "next/link";
import { Layers, CheckCircle2, FileEdit, Star, Plus } from "lucide-react";
import { getAllProducts, getDashboardStats } from "@/lib/products/queries";
import { ProductsTable } from "@/components/admin/products-table";

export const dynamic = "force-dynamic";

const cards = [
  { key: "total", label: "Total Fashion Items", icon: Layers },
  { key: "published", label: "Published Items", icon: CheckCircle2 },
  { key: "draft", label: "Draft Items", icon: FileEdit },
  { key: "featured", label: "Featured Items", icon: Star },
] as const;

export default async function AdminDashboardPage() {
  const [stats, products] = await Promise.all([
    getDashboardStats(),
    getAllProducts(),
  ]);
  const recent = products.slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-black">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-black/60">
            Manage your fashion catalog and publish new items.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <Plus size={16} />
          Add New Fashion
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              className="rounded-[24px] border border-black/10 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.18em] text-black/50">
                  {card.label}
                </span>
                <Icon size={18} className="text-black/40" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-black">
                {stats[card.key]}
              </p>
            </div>
          );
        })}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-black">Recent products</h2>
          <Link
            href="/admin/products"
            className="text-sm text-black/60 hover:text-black"
          >
            View all
          </Link>
        </div>
        <ProductsTable products={recent} />
      </div>
    </div>
  );
}
