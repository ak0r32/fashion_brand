import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllProducts } from "@/lib/products/queries";
import { ProductsTable } from "@/components/admin/products-table";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-black">
            Products
          </h1>
          <p className="mt-1 text-sm text-black/60">
            {products.length} fashion {products.length === 1 ? "item" : "items"}{" "}
            in your catalog.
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

      <ProductsTable products={products} withControls />
    </div>
  );
}
