import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  type AdminProduct,
  type ProductRow,
  toAdminProduct,
  toFashionItem,
} from "@/lib/products/types";
import type { FashionItem } from "@/lib/mock-data";

const SELECT = "*, product_images(*)";

// ---------------------------------------------------------------------------
// Public queries (published only)
// ---------------------------------------------------------------------------

export async function getPublishedProducts(): Promise<FashionItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getPublishedProducts", error.message);
    return [];
  }
  return (data as ProductRow[]).map(toFashionItem);
}

export async function getTrendingProducts(limit = 6): Promise<FashionItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("status", "published")
    .eq("trending", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data as ProductRow[]).map(toFashionItem);
}

export async function getFeaturedProducts(limit = 6): Promise<FashionItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("status", "published")
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data as ProductRow[]).map(toFashionItem);
}

export async function getProductBySlug(slug: string): Promise<FashionItem | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;
  return toFashionItem(data as ProductRow);
}

export async function getRelatedProducts(
  slug: string,
  category: string,
  limit = 3,
): Promise<FashionItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("status", "published")
    .eq("category", category)
    .neq("slug", slug)
    .limit(limit);

  if (error) return [];
  return (data as ProductRow[]).map(toFashionItem);
}

export async function getBudgetProducts(cap: number): Promise<FashionItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("status", "published")
    .lt("price", cap)
    .order("price", { ascending: true });

  if (error) return [];
  return (data as ProductRow[]).map(toFashionItem);
}

export async function getPublishedSlugs(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("slug")
    .eq("status", "published");
  if (error || !data) return [];
  return data.map((r) => r.slug as string);
}

// ---------------------------------------------------------------------------
// Admin queries (all statuses — RLS restricts to admins)
// ---------------------------------------------------------------------------

export async function getAllProducts(): Promise<AdminProduct[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getAllProducts", error.message);
    return [];
  }
  return (data as ProductRow[]).map(toAdminProduct);
}

export async function getProductById(id: string): Promise<AdminProduct | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return toAdminProduct(data as ProductRow);
}

export type DashboardStats = {
  total: number;
  published: number;
  draft: number;
  featured: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("status, featured");

  if (error || !data) {
    return { total: 0, published: 0, draft: 0, featured: 0 };
  }

  const rows = data as { status: string; featured: boolean }[];
  return {
    total: rows.length,
    published: rows.filter((r) => r.status === "published").length,
    draft: rows.filter((r) => r.status === "draft").length,
    featured: rows.filter((r) => r.featured).length,
  };
}
