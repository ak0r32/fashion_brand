"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentAdmin } from "@/lib/auth";
import {
  type ProductImageInput,
  type ProductInput,
  type ProductStatus,
  slugify,
  validateProductInput,
} from "@/lib/products/types";

export type ActionResult =
  | { ok: true; id: string; slug: string }
  | { ok: false; error: string };

const BUCKET =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET ?? "product-images";

function normalizeImages(images: ProductImageInput[]) {
  const cleaned = images
    .filter((img) => img.url)
    .map((img, index) => ({ ...img, position: index }));

  if (cleaned.length > 0 && !cleaned.some((img) => img.isPrimary)) {
    cleaned[0].isPrimary = true;
  }
  // Guarantee exactly one primary.
  let primarySeen = false;
  for (const img of cleaned) {
    if (img.isPrimary && !primarySeen) {
      primarySeen = true;
    } else {
      img.isPrimary = false;
    }
  }
  return cleaned;
}

async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  name: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(name) || "fashion-item";
  let candidate = base;
  let n = 1;
  // Loop until we find a slug not used by a different product.
  while (true) {
    const { data } = await supabase
      .from("products")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data || data.id === excludeId) return candidate;
    n += 1;
    candidate = `${base}-${n}`;
  }
}

function revalidatePublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/fashion");
  revalidatePath("/budget/[priceSlug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (slug) revalidatePath(`/fashion/${slug}`);
}

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Not authorized." };

  const validationError = validateProductInput(input);
  if (validationError) return { ok: false, error: validationError };

  const supabase = await createSupabaseServerClient();
  const slug = await uniqueSlug(supabase, input.name);

  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      price: input.price,
      original_price: input.originalPrice,
      category: input.category,
      gender: input.gender,
      sizes: input.sizes,
      material: input.material.trim(),
      tags: input.tags,
      featured: input.featured,
      trending: input.trending,
      status: input.status,
      external_url: input.externalUrl.trim(),
    })
    .select("id, slug")
    .single();

  if (error || !product) {
    return { ok: false, error: error?.message ?? "Failed to create product." };
  }

  const images = normalizeImages(input.images);
  if (images.length > 0) {
    const { error: imgError } = await supabase.from("product_images").insert(
      images.map((img) => ({
        product_id: product.id,
        url: img.url,
        storage_path: img.storagePath,
        alt: img.alt || input.name.trim(),
        is_primary: img.isPrimary,
        position: img.position,
      })),
    );
    if (imgError) return { ok: false, error: imgError.message };
  }

  revalidatePublic(product.slug);
  return { ok: true, id: product.id, slug: product.slug };
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Not authorized." };

  const validationError = validateProductInput(input);
  if (validationError) return { ok: false, error: validationError };

  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("products")
    .select("id, slug, name")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return { ok: false, error: "Product not found." };

  // Only regenerate the slug when the name changes, to keep links stable.
  const slug =
    existing.name === input.name.trim()
      ? existing.slug
      : await uniqueSlug(supabase, input.name, id);

  const { error } = await supabase
    .from("products")
    .update({
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      price: input.price,
      original_price: input.originalPrice,
      category: input.category,
      gender: input.gender,
      sizes: input.sizes,
      material: input.material.trim(),
      tags: input.tags,
      featured: input.featured,
      trending: input.trending,
      status: input.status,
      external_url: input.externalUrl.trim(),
    })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  // Sync images: remove ones no longer present (delete their storage objects),
  // keep existing, insert new. Simplest robust approach: replace the whole set.
  const { data: currentImages } = await supabase
    .from("product_images")
    .select("id, storage_path, url")
    .eq("product_id", id);

  const keptUrls = new Set(input.images.map((img) => img.url));
  const removed = (currentImages ?? []).filter(
    (img) => !keptUrls.has(img.url),
  );
  const removedPaths = removed
    .map((img) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  // Delete all rows, then reinsert the desired set in order.
  await supabase.from("product_images").delete().eq("product_id", id);

  const images = normalizeImages(input.images);
  if (images.length > 0) {
    const { error: imgError } = await supabase.from("product_images").insert(
      images.map((img) => ({
        product_id: id,
        url: img.url,
        storage_path: img.storagePath,
        alt: img.alt || input.name.trim(),
        is_primary: img.isPrimary,
        position: img.position,
      })),
    );
    if (imgError) return { ok: false, error: imgError.message };
  }

  if (removedPaths.length > 0) {
    try {
      const service = createSupabaseAdminClient();
      await service.storage.from(BUCKET).remove(removedPaths);
    } catch (err) {
      console.error("Failed to remove old images from storage", err);
    }
  }

  revalidatePublic(slug);
  if (existing.slug !== slug) revalidatePath(`/fashion/${existing.slug}`);
  return { ok: true, id, slug };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Not authorized." };

  const supabase = await createSupabaseServerClient();

  const { data: product } = await supabase
    .from("products")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();
  if (!product) return { ok: false, error: "Product not found." };

  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  const paths = (images ?? [])
    .map((img) => img.storage_path)
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) {
    try {
      const service = createSupabaseAdminClient();
      await service.storage.from(BUCKET).remove(paths);
    } catch (err) {
      console.error("Failed to remove images from storage", err);
    }
  }

  revalidatePublic(product.slug);
  return { ok: true, id, slug: product.slug };
}

export async function setProductStatus(
  id: string,
  status: ProductStatus,
): Promise<ActionResult> {
  return patchProduct(id, { status });
}

export async function setProductFeatured(
  id: string,
  featured: boolean,
): Promise<ActionResult> {
  return patchProduct(id, { featured });
}

export async function setProductTrending(
  id: string,
  trending: boolean,
): Promise<ActionResult> {
  return patchProduct(id, { trending });
}

type ProductPatch = {
  status?: ProductStatus;
  featured?: boolean;
  trending?: boolean;
};

async function patchProduct(
  id: string,
  patch: ProductPatch,
): Promise<ActionResult> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Not authorized." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("id, slug")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Update failed." };
  }
  revalidatePublic(data.slug);
  return { ok: true, id: data.id, slug: data.slug };
}
