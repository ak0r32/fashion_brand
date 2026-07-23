-- STYLELITE — dynamic fashion content schema
-- Tables: products, product_images, admins
-- Security: Row Level Security. Public can read PUBLISHED products only.
--           Only users listed in `admins` can insert/update/delete.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'product_status') then
    create type product_status as enum ('draft', 'published');
  end if;
  if not exists (select 1 from pg_type where typname = 'product_gender') then
    create type product_gender as enum ('Men', 'Women', 'Unisex');
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- admins: allow-list of Supabase Auth users permitted to manage content
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price integer not null check (price >= 0),
  original_price integer check (original_price >= 0),
  category text not null,
  gender product_gender not null default 'Unisex',
  sizes text[] not null default '{}',
  material text not null default '',
  tags text[] not null default '{}',
  featured boolean not null default false,
  trending boolean not null default false,
  status product_status not null default 'draft',
  external_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_idx on public.products (status);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_at_idx on public.products (created_at desc);

-- Discount percentage is derived, never stored manually.
create or replace function public.product_discount(p_price integer, p_original integer)
returns integer
language sql
immutable
as $$
  select case
    when p_original is null or p_original <= 0 or p_price >= p_original then 0
    else round(((p_original - p_price)::numeric / p_original) * 100)::int
  end;
$$;

-- ---------------------------------------------------------------------------
-- product_images (one product has many images)
-- ---------------------------------------------------------------------------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  storage_path text,            -- null for externally-hosted (migrated) images
  alt text not null default '',
  is_primary boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_id_idx on public.product_images (product_id);
create unique index if not exists product_images_one_primary
  on public.product_images (product_id) where is_primary;

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.admins enable row level security;

-- products: anyone can read published; admins can read/write everything
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (status = 'published' or public.is_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- product_images: readable when parent product is readable; admins manage
drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read" on public.product_images
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.status = 'published'
    )
  );

drop policy if exists "product_images_admin_write" on public.product_images;
create policy "product_images_admin_write" on public.product_images
  for all using (public.is_admin()) with check (public.is_admin());

-- admins: a user may read their own admin row (used for gating)
drop policy if exists "admins_self_read" on public.admins;
create policy "admins_self_read" on public.admins
  for select using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage bucket for product images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_storage_public_read" on storage.objects;
create policy "product_images_storage_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_storage_admin_write" on storage.objects;
create policy "product_images_storage_admin_write" on storage.objects
  for all using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Table grants (RLS still enforces row-level access on top of these)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.products, public.product_images to anon, authenticated;
grant insert, update, delete on public.products, public.product_images to authenticated;
grant select on public.admins to authenticated;
grant all on public.products, public.product_images, public.admins to service_role;
