-- 006_create_product_variants.sql
-- Shoe variants by size and color, each with its own SKU, optional barcode, cost, wholesale price, and retail price.

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  barcode text unique,
  size text not null,
  color text not null,
  cost_price numeric(12, 2) not null default 0 check (cost_price >= 0),
  wholesale_price numeric(12, 2) not null check (wholesale_price >= 0),
  retail_price numeric(12, 2) not null check (retail_price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_product_variants_product_size_color unique (product_id, size, color)
);

create index if not exists idx_product_variants_product_id on public.product_variants (product_id);
create index if not exists idx_product_variants_sku on public.product_variants (sku);
create index if not exists idx_product_variants_barcode on public.product_variants (barcode) where barcode is not null;
create index if not exists idx_product_variants_size_color on public.product_variants (size, color);
create index if not exists idx_product_variants_is_active on public.product_variants (is_active);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row
  execute function public.set_updated_at();
