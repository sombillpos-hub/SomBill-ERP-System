-- 005_create_products.sql
-- Base shoe products linked to categories and brands.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  product_code text not null unique,
  description text,
  category_id uuid not null references public.categories(id) on delete restrict,
  brand_id uuid references public.brands(id) on delete set null,
  image_url text,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_brand_id on public.products (brand_id);
create index if not exists idx_products_created_by on public.products (created_by);
create index if not exists idx_products_is_active on public.products (is_active);
create index if not exists idx_products_name on public.products (name);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- Multiple product gallery images per shoe product
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  is_primary boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product_id on public.product_images (product_id);
create index if not exists idx_product_images_sort on public.product_images (product_id, sort_order);
