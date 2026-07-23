/**
 * Seed / migration script.
 * - Creates the first admin user in Supabase Auth (from ADMIN_EMAIL/PASSWORD).
 * - Migrates the existing static `fashionItems` into the database, preserving
 *   names, prices, categories, tags and image URLs. Existing (external) image
 *   URLs are stored as-is; only NEW uploads go to Supabase Storage.
 *
 * Run with:  npm run seed
 * (loads .env.local via node --env-file)
 */
import { createClient } from "@supabase/supabase-js";
import { fashionItems } from "../lib/mock-data";
import { slugify } from "../lib/products/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureAdmin(): Promise<void> {
  if (!adminEmail || !adminPassword) {
    console.warn("ADMIN_EMAIL/ADMIN_PASSWORD not set — skipping admin creation.");
    return;
  }

  // Find an existing user by listing (local/dev scale is small).
  const { data: list } = await supabase.auth.admin.listUsers();
  let user = list?.users.find((u) => u.email === adminEmail) ?? null;

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    });
    if (error) {
      console.error("Failed to create admin user:", error.message);
      process.exit(1);
    }
    user = data.user;
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  if (user) {
    const { error } = await supabase
      .from("admins")
      .upsert({ user_id: user.id }, { onConflict: "user_id" });
    if (error) console.error("Failed to grant admin role:", error.message);
    else console.log("Admin role granted.");
  }
}

async function migrateProducts(): Promise<void> {
  let created = 0;
  let skipped = 0;

  for (const item of fashionItems) {
    const slug = item.slug || slugify(item.name);

    const { data: existing } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing) {
      skipped += 1;
      continue;
    }

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        name: item.name,
        slug,
        description: item.description,
        price: item.price,
        original_price: item.originalPrice,
        category: item.category,
        gender: item.gender,
        sizes: item.sizes,
        material: item.material,
        tags: item.tags,
        featured: item.featured,
        trending: item.trending,
        status: "published",
        external_url: item.externalUrl,
      })
      .select("id")
      .single();

    if (error || !product) {
      console.error(`Failed to insert ${item.name}:`, error?.message);
      continue;
    }

    const images = item.images.map((imageUrl, index) => ({
      product_id: product.id,
      url: imageUrl,
      storage_path: null,
      alt: `${item.name} style ${index + 1}`,
      is_primary: index === 0,
      position: index,
    }));

    const { error: imgError } = await supabase
      .from("product_images")
      .insert(images);
    if (imgError) console.error(`Images for ${item.name}:`, imgError.message);

    created += 1;
  }

  console.log(`Products migrated: ${created} created, ${skipped} skipped.`);
}

async function main() {
  await ensureAdmin();
  await migrateProducts();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
