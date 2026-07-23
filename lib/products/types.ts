import type { Category, FashionItem, Gender } from "@/lib/mock-data";

export type ProductStatus = "draft" | "published";

export const CATEGORIES: Category[] = [
  "Casual",
  "Streetwear",
  "Formal",
  "Traditional",
  "Accessories",
  "Other",
];

export const GENDERS: Gender[] = ["Men", "Women", "Unisex"];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

/** Raw image row from the database. */
export type ProductImage = {
  id: string;
  product_id: string;
  url: string;
  storage_path: string | null;
  alt: string;
  is_primary: boolean;
  position: number;
};

/** Raw product row joined with its images. */
export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  original_price: number | null;
  category: string;
  gender: Gender;
  sizes: string[];
  material: string;
  tags: string[];
  featured: boolean;
  trending: boolean;
  status: ProductStatus;
  external_url: string;
  created_at: string;
  updated_at: string;
  product_images: ProductImage[];
};

/** Product as shown in the admin dashboard (includes status + metadata). */
export type AdminProduct = FashionItem & {
  status: ProductStatus;
  createdAt: string;
  primaryImage: string | null;
  imageRows: ProductImage[];
};

/** Image payload sent from the client form after uploading to storage. */
export type ProductImageInput = {
  url: string;
  storagePath: string | null;
  alt: string;
  isPrimary: boolean;
  position: number;
};

/** Full product payload submitted by the admin create/edit form. */
export type ProductInput = {
  name: string;
  description: string;
  category: string;
  gender: Gender;
  price: number;
  originalPrice: number | null;
  sizes: string[];
  material: string;
  tags: string[];
  externalUrl: string;
  featured: boolean;
  trending: boolean;
  status: ProductStatus;
  images: ProductImageInput[];
};

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/** Server-side validation of a product payload. Returns an error string or null. */
export function validateProductInput(input: ProductInput): string | null {
  if (!input.name?.trim()) return "Fashion name is required.";
  if (!input.description?.trim()) return "Description is required.";
  if (!CATEGORIES.includes(input.category as Category))
    return "A valid category is required.";
  if (!GENDERS.includes(input.gender)) return "A valid gender is required.";
  if (!Number.isFinite(input.price) || input.price < 0)
    return "A valid price is required.";
  if (
    input.originalPrice !== null &&
    (!Number.isFinite(input.originalPrice) || input.originalPrice < 0)
  )
    return "Original price must be a valid amount.";
  if (
    input.externalUrl &&
    !/^https?:\/\//i.test(input.externalUrl.trim())
  )
    return "The 'Where to Buy' URL must start with http:// or https://";
  return null;
}

export function calcDiscount(price: number, originalPrice: number | null): number {
  if (!originalPrice || originalPrice <= 0 || price >= originalPrice) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function discountLabel(price: number, originalPrice: number | null): string {
  const pct = calcDiscount(price, originalPrice);
  return pct > 0 ? `${pct}% off` : "";
}

/** Stable, URL-safe slug from a fashion name. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function sortedImages(rows: ProductImage[]): ProductImage[] {
  return [...(rows ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.position - b.position;
  });
}

/** Map a DB row to the public `FashionItem` shape used by existing components. */
export function toFashionItem(row: ProductRow): FashionItem {
  const images = sortedImages(row.product_images).map((img) => img.url);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price ?? row.price,
    discount: discountLabel(row.price, row.original_price),
    category: row.category as Category,
    gender: row.gender,
    sizes: row.sizes ?? [],
    material: row.material,
    images: images.length > 0 ? images : ["/window.svg"],
    tags: row.tags ?? [],
    externalUrl: row.external_url,
    featured: row.featured,
    trending: row.trending,
  };
}

/** Map a DB row to the richer admin shape. */
export function toAdminProduct(row: ProductRow): AdminProduct {
  const rows = sortedImages(row.product_images);
  return {
    ...toFashionItem(row),
    status: row.status,
    createdAt: row.created_at,
    primaryImage: rows[0]?.url ?? null,
    imageRows: rows,
  };
}
