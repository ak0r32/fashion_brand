"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ImagePlus, Star, X } from "lucide-react";
import type { Gender } from "@/lib/mock-data";
import {
  ALLOWED_IMAGE_TYPES,
  CATEGORIES,
  GENDERS,
  MAX_IMAGE_BYTES,
  SIZES,
  calcDiscount,
  type AdminProduct,
  type ProductInput,
  type ProductStatus,
} from "@/lib/products/types";
import { createProduct, updateProduct } from "@/lib/products/actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/admin/toast";

const BUCKET =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ?? "product-images";

const TAG_SUGGESTIONS = [
  "Minimal",
  "Casual",
  "Streetwear",
  "Summer",
  "Trending",
];

type ImageItem = {
  key: string;
  url: string | null;
  storagePath: string | null;
  previewUrl: string;
  alt: string;
  isPrimary: boolean;
  uploading: boolean;
  error?: string;
};

function toImageItems(product?: AdminProduct): ImageItem[] {
  if (!product) return [];
  return product.imageRows.map((img, index) => ({
    key: img.id,
    url: img.url,
    storagePath: img.storage_path,
    previewUrl: img.url,
    alt: img.alt,
    isPrimary: img.is_primary || index === 0,
    uploading: false,
  }));
}

export function ProductForm({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState<string>(
    product?.category ?? "Casual",
  );
  const [gender, setGender] = useState<Gender>(product?.gender ?? "Unisex");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [originalPrice, setOriginalPrice] = useState(
    product?.originalPrice && product.originalPrice !== product.price
      ? String(product.originalPrice)
      : "",
  );
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? []);
  const [material, setMaterial] = useState(product?.material ?? "");
  const [tags, setTags] = useState<string[]>(product?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [externalUrl, setExternalUrl] = useState(product?.externalUrl ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [trending, setTrending] = useState(product?.trending ?? false);
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? "draft");
  const [images, setImages] = useState<ImageItem[]>(toImageItems(product));
  const [formError, setFormError] = useState<string | null>(null);

  const priceNum = Number(price);
  const originalNum = originalPrice ? Number(originalPrice) : null;
  const discount =
    originalNum && priceNum ? calcDiscount(priceNum, originalNum) : 0;

  function toggleSize(size: string) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  }

  function addTag(raw: string) {
    const value = raw.trim().replace(/,$/, "");
    if (value && !tags.includes(value)) setTags((prev) => [...prev, value]);
    setTagInput("");
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const supabase = createSupabaseBrowserClient();

    for (const file of Array.from(files)) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: only JPG, PNG or WebP allowed.`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name}: image must be under 5 MB.`);
        continue;
      }

      const key = crypto.randomUUID();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${key}.${ext}`;
      const previewUrl = URL.createObjectURL(file);

      setImages((prev) => [
        ...prev,
        {
          key,
          url: null,
          storagePath: null,
          previewUrl,
          alt: name,
          isPrimary: prev.length === 0,
          uploading: true,
        },
      ]);

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { contentType: file.type, upsert: false });

      if (error) {
        toast.error(`${file.name}: upload failed (${error.message}).`);
        setImages((prev) => prev.filter((img) => img.key !== key));
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET).getPublicUrl(path);

      setImages((prev) =>
        prev.map((img) =>
          img.key === key
            ? { ...img, url: publicUrl, storagePath: path, uploading: false }
            : img,
        ),
      );
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function removeImage(item: ImageItem) {
    // If this was uploaded during this session (has a storage path) and is not
    // already persisted with the product, clean it up from storage.
    const isNewUpload =
      item.storagePath &&
      !product?.imageRows.some((row) => row.storage_path === item.storagePath);
    if (isNewUpload && item.storagePath) {
      const supabase = createSupabaseBrowserClient();
      await supabase.storage.from(BUCKET).remove([item.storagePath]);
    }
    setImages((prev) => {
      const next = prev.filter((img) => img.key !== item.key);
      if (item.isPrimary && next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0].isPrimary = true;
      }
      return next;
    });
  }

  function setPrimary(key: string) {
    setImages((prev) =>
      prev.map((img) => ({ ...img, isPrimary: img.key === key })),
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function buildInput(nextStatus: ProductStatus): ProductInput {
    return {
      name,
      description,
      category,
      gender,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      sizes,
      material,
      tags,
      externalUrl,
      featured,
      trending,
      status: nextStatus,
      images: images
        .filter((img) => img.url)
        .map((img, index) => ({
          url: img.url as string,
          storagePath: img.storagePath,
          alt: img.alt || name,
          isPrimary: img.isPrimary,
          position: index,
        })),
    };
  }

  function submit(nextStatus: ProductStatus) {
    setFormError(null);
    if (images.some((img) => img.uploading)) {
      setFormError("Please wait for images to finish uploading.");
      return;
    }
    const input = buildInput(nextStatus);
    startTransition(async () => {
      const result = product
        ? await updateProduct(product.id, input)
        : await createProduct(input);

      if (result.ok) {
        toast.success(
          product
            ? "Fashion item updated successfully."
            : nextStatus === "published"
              ? "Fashion item published successfully."
              : "Draft saved successfully.",
        );
        router.push("/admin/products");
        router.refresh();
      } else {
        setFormError(result.error);
        toast.error(result.error);
      }
    });
  }

  const inputClass =
    "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black";
  const labelClass = "mb-1.5 block text-sm font-medium text-black/70";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="rounded-full border border-black/10 p-2 text-black/60 hover:bg-black hover:text-white"
        >
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-black">
          {product ? "Edit Fashion" : "Add New Fashion"}
        </h1>
      </div>

      {formError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left column */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              Basic Information
            </h2>
            <div>
              <label className={labelClass}>Fashion Name *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Minimal Black Streetwear T-Shirt"
              />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className={`${inputClass} resize-y`}
                placeholder="Describe the fashion item…"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className={inputClass}
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              Pricing
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={inputClass}
                  placeholder="699"
                />
              </div>
              <div>
                <label className={labelClass}>Original Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className={inputClass}
                  placeholder="999"
                />
              </div>
            </div>
            {discount > 0 ? (
              <p className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
                {discount}% OFF
              </p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              Fashion Details
            </h2>
            <div>
              <label className={labelClass}>Available Sizes</label>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                      sizes.includes(size)
                        ? "border-black bg-black text-white"
                        : "border-black/10 bg-white text-black/70 hover:border-black"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Material / Fabric</label>
              <input
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className={inputClass}
                placeholder="Cotton blend"
              />
            </div>
            <div>
              <label className={labelClass}>Style Tags</label>
              <div className="mb-2 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-black/5 px-3 py-1 text-sm text-black/70"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="text-black/40 hover:text-black"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                className={inputClass}
                placeholder="Type a tag and press Enter"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TAG_SUGGESTIONS.filter((s) => !tags.includes(s)).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addTag(s)}
                    className="rounded-full border border-black/10 px-3 py-1 text-xs text-black/50 hover:border-black hover:text-black"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              External Shopping Link
            </h2>
            <div>
              <label className={labelClass}>&quot;Where to Buy&quot; URL</label>
              <input
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                className={inputClass}
                placeholder="https://store.example.com/product"
              />
              <p className="mt-1 text-xs text-black/40">
                Shown as a &quot;Find Where to Buy&quot; button that opens in a
                new tab.
              </p>
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              Images
            </h2>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/15 bg-[#f8f5ef] px-4 py-8 text-sm text-black/50 hover:border-black/40"
            >
              <ImagePlus size={22} />
              Click to upload images
              <span className="text-xs text-black/40">
                JPG, PNG, WebP · up to 5 MB each
              </span>
            </button>

            <div className="space-y-3">
              {images.map((img, index) => (
                <div
                  key={img.key}
                  className="flex items-center gap-3 rounded-2xl border border-black/10 p-2"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f8f5ef]">
                    <Image
                      src={img.previewUrl}
                      alt={img.alt || "preview"}
                      fill
                      sizes="64px"
                      className="object-cover"
                      unoptimized
                    />
                    {img.uploading ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-[10px] text-white">
                        Uploading…
                      </div>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setPrimary(img.key)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        img.isPrimary
                          ? "bg-black text-white"
                          : "border border-black/10 text-black/50 hover:text-black"
                      }`}
                    >
                      <Star size={12} />
                      {img.isPrimary ? "Primary" : "Set primary"}
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveImage(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      className="rounded-full border border-black/10 p-1.5 text-black/50 hover:text-black disabled:opacity-30"
                    >
                      <ArrowLeft size={13} className="rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(index, 1)}
                      disabled={index === images.length - 1}
                      title="Move down"
                      className="rounded-full border border-black/10 p-1.5 text-black/50 hover:text-black disabled:opacity-30"
                    >
                      <ArrowRight size={13} className="rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(img)}
                      title="Remove"
                      className="rounded-full border border-black/10 p-1.5 text-red-500 hover:bg-red-500 hover:text-white"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-[24px] border border-black/10 bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-black/50">
              Visibility
            </h2>
            <label className="flex items-center justify-between">
              <span className="text-sm text-black/70">Featured</span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-5 w-5 accent-black"
              />
            </label>
            <label className="flex items-center justify-between">
              <span className="text-sm text-black/70">Trending</span>
              <input
                type="checkbox"
                checked={trending}
                onChange={(e) => setTrending(e.target.checked)}
                className="h-5 w-5 accent-black"
              />
            </label>
            <div>
              <label className={labelClass}>Status</label>
              <div className="grid grid-cols-2 gap-2">
                {(["draft", "published"] as ProductStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                      status === s
                        ? "border-black bg-black text-white"
                        : "border-black/10 bg-white text-black/70 hover:border-black"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => submit(status)}
              disabled={pending}
              className="w-full rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
            >
              {pending
                ? "Saving…"
                : product
                  ? "Save Changes"
                  : status === "published"
                    ? "Publish"
                    : "Save Product"}
            </button>
            {!product ? (
              <button
                type="button"
                onClick={() => submit("draft")}
                disabled={pending}
                className="w-full rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-black/5 disabled:opacity-60"
              >
                Save as Draft
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
