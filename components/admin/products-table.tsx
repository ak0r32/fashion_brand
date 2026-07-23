"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Eye, Pencil, Trash2, Upload, DownloadCloud } from "lucide-react";
import type { AdminProduct } from "@/lib/products/types";
import { deleteProduct, setProductStatus } from "@/lib/products/actions";
import { formatPrice } from "@/lib/site-config";
import { useToast } from "@/components/admin/toast";
import { useRouter } from "next/navigation";

type Props = {
  products: AdminProduct[];
  withControls?: boolean;
};

type StatusFilter = "all" | "published" | "draft" | "featured" | "trending";
type SortKey = "newest" | "oldest" | "price";

function StatusBadge({ status }: { status: AdminProduct["status"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
        status === "published"
          ? "bg-emerald-100 text-emerald-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      {status}
    </span>
  );
}

export function ProductsTable({ products, withControls = false }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [toDelete, setToDelete] = useState<AdminProduct | null>(null);

  const rows = useMemo(() => {
    let list = [...products];
    if (withControls) {
      const q = search.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.join(" ").toLowerCase().includes(q),
        );
      }
      if (statusFilter === "published" || statusFilter === "draft") {
        list = list.filter((p) => p.status === statusFilter);
      } else if (statusFilter === "featured") {
        list = list.filter((p) => p.featured);
      } else if (statusFilter === "trending") {
        list = list.filter((p) => p.trending);
      }
      list.sort((a, b) => {
        if (sort === "price") return a.price - b.price;
        const at = new Date(a.createdAt).getTime();
        const bt = new Date(b.createdAt).getTime();
        return sort === "oldest" ? at - bt : bt - at;
      });
    }
    return list;
  }, [products, withControls, search, statusFilter, sort]);

  function handleToggleStatus(product: AdminProduct) {
    const next = product.status === "published" ? "draft" : "published";
    startTransition(async () => {
      const result = await setProductStatus(product.id, next);
      if (result.ok) {
        toast.success(
          next === "published"
            ? "Fashion item published successfully."
            : "Fashion item unpublished.",
        );
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  function handleDelete() {
    if (!toDelete) return;
    const product = toDelete;
    startTransition(async () => {
      const result = await deleteProduct(product.id);
      if (result.ok) {
        toast.success("Fashion item deleted successfully.");
        setToDelete(null);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <div>
      {withControls ? (
        <div className="mb-5 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or tag"
            className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm outline-none focus:border-black"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="featured">Featured</option>
            <option value="trending">Trending</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price">Price</option>
          </select>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[24px] border border-black/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-black/10 bg-[#f8f5ef] text-xs uppercase tracking-[0.14em] text-black/50">
              <tr>
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-black/50">
                    No fashion items found.
                  </td>
                </tr>
              ) : (
                rows.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-black/5 last:border-none"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-black/10 bg-[#f8f5ef]">
                          {product.primaryImage ? (
                            <Image
                              src={product.primaryImage}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-medium text-black">{product.name}</p>
                          <div className="mt-0.5 flex gap-1.5">
                            {product.featured ? (
                              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-black/50">
                                Featured
                              </span>
                            ) : null}
                            {product.trending ? (
                              <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] uppercase tracking-wide text-black/50">
                                Trending
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-black/70">{product.category}</td>
                    <td className="px-4 py-3 text-black/70">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="px-4 py-3 text-black/60">
                      {new Date(product.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {product.status === "published" ? (
                          <Link
                            href={`/fashion/${product.slug}`}
                            target="_blank"
                            title="View"
                            className="rounded-full border border-black/10 p-2 text-black/60 hover:bg-black hover:text-white"
                          >
                            <Eye size={15} />
                          </Link>
                        ) : null}
                        <Link
                          href={`/admin/products/edit/${product.id}`}
                          title="Edit"
                          className="rounded-full border border-black/10 p-2 text-black/60 hover:bg-black hover:text-white"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(product)}
                          disabled={pending}
                          title={
                            product.status === "published"
                              ? "Unpublish"
                              : "Publish"
                          }
                          className="rounded-full border border-black/10 p-2 text-black/60 hover:bg-black hover:text-white disabled:opacity-50"
                        >
                          {product.status === "published" ? (
                            <DownloadCloud size={15} />
                          ) : (
                            <Upload size={15} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(product)}
                          disabled={pending}
                          title="Delete"
                          className="rounded-full border border-black/10 p-2 text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {toDelete ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-black">
              Delete fashion item?
            </h3>
            <p className="mt-2 text-sm text-black/60">
              Are you sure you want to delete{" "}
              <span className="font-medium text-black">{toDelete.name}</span>?
              This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setToDelete(null)}
                disabled={pending}
                className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium text-black hover:bg-black/5 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={pending}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {pending ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
