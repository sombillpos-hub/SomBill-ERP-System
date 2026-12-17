-- 021_shoe_domain_enhancements.sql
-- Footwear-specific enhancements:
-- 1. Shoe attributes (gender, size_system, material, season) and variant min_selling_price
-- 2. Wholesale Carton / Dozen Size-Run Packs (shoe_packs, shoe_pack_items)
-- 3. 1-Click POS Size Exchanges (size_exchanges) + stock_movements exchange types

-- =============================================================================
-- 1. Footwear Attributes on Products & Floor Price on Product Variants
-- =============================================================================
alter table public.products
  add column if not exists gender text not null default 'unisex'
    check (gender in ('men', 'women', 'kids', 'unisex')),
  add column if not exists size_system text not null default 'EU'
    check (size_system in ('EU', 'US', 'UK')),
  add column if not exists material text,
  add column if not exists season text;

create index if not exists idx_products_gender on public.products (gender);

alter table public.product_variants
  add column if not exists min_selling_price numeric(12, 2) not null default 0
    check (min_selling_price >= 0);

-- =============================================================================
-- 2. Wholesale Carton / Dozen Size-Run Packs
-- =============================================================================
create table if not exists public.shoe_packs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  pack_name text not null,
  pack_sku text not null unique,
  pairs_per_pack integer not null check (pairs_per_pack > 0),
  pack_wholesale_price numeric(12, 2) not null check (pack_wholesale_price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shoe_packs_product_id on public.shoe_packs (product_id);
create index if not exists idx_shoe_packs_is_active on public.shoe_packs (is_active);

drop trigger if exists trg_shoe_packs_updated_at on public.shoe_packs;
create trigger trg_shoe_packs_updated_at
  before update on public.shoe_packs
  for each row
  execute function public.set_updated_at();

create table if not exists public.shoe_pack_items (
  id uuid primary key default gen_random_uuid(),
  pack_id uuid not null references public.shoe_packs(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity_in_pack integer not null check (quantity_in_pack > 0),
  created_at timestamptz not null default now(),
  constraint uq_shoe_pack_items_pack_variant unique (pack_id, variant_id)
);

create index if not exists idx_shoe_pack_items_pack_id on public.shoe_pack_items (pack_id);
create index if not exists idx_shoe_pack_items_variant_id on public.shoe_pack_items (variant_id);

-- =============================================================================
-- 3. 1-Click POS Size Exchanges
-- =============================================================================
create table if not exists public.size_exchanges (
  id uuid primary key default gen_random_uuid(),
  exchange_number text not null unique,
  sale_id uuid not null references public.sales(id) on delete restrict,
  sale_item_id uuid not null references public.sale_items(id) on delete restrict,
  returned_variant_id uuid not null references public.product_variants(id) on delete restrict,
  replacement_variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price_difference numeric(12, 2) not null default 0,
  reason text,
  notes text,
  processed_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint chk_size_exchanges_different_variants check (returned_variant_id <> replacement_variant_id)
);

create index if not exists idx_size_exchanges_sale_id on public.size_exchanges (sale_id);
create index if not exists idx_size_exchanges_sale_item_id on public.size_exchanges (sale_item_id);
create index if not exists idx_size_exchanges_returned_variant on public.size_exchanges (returned_variant_id);
create index if not exists idx_size_exchanges_replacement_variant on public.size_exchanges (replacement_variant_id);
create index if not exists idx_size_exchanges_processed_by on public.size_exchanges (processed_by);
create index if not exists idx_size_exchanges_created_at on public.size_exchanges (created_at desc);

-- Allow exchange_in and exchange_out in stock_movements ledger
alter table public.stock_movements
  drop constraint if exists stock_movements_movement_type_check;

alter table public.stock_movements
  add constraint stock_movements_movement_type_check check (
    movement_type in (
      'purchase_in',
      'sale_out',
      'return_in',
      'exchange_in',
      'exchange_out',
      'adjustment_in',
      'adjustment_out',
      'damaged_out'
    )
  );

alter table public.stock_movements
  drop constraint if exists stock_movements_reference_type_check;

alter table public.stock_movements
  add constraint stock_movements_reference_type_check check (
    reference_type is null or reference_type in ('purchase', 'sale', 'return', 'exchange', 'adjustment')
  );

-- =============================================================================
-- 4. Row Level Security for New Tables
-- =============================================================================
alter table public.shoe_packs enable row level security;
alter table public.shoe_pack_items enable row level security;
alter table public.size_exchanges enable row level security;

create policy "shoe_packs_select_staff"
  on public.shoe_packs for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "shoe_packs_manage_manager"
  on public.shoe_packs for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "shoe_pack_items_select_staff"
  on public.shoe_pack_items for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "shoe_pack_items_manage_manager"
  on public.shoe_pack_items for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "size_exchanges_select_manager_or_own"
  on public.size_exchanges for select
  to authenticated
  using (
    (select private.is_manager())
    or ((select private.is_cashier()) and processed_by = (select auth.uid()))
  );

create policy "size_exchanges_insert_staff"
  on public.size_exchanges for insert
  to authenticated
  with check (
    (select private.is_manager())
    or ((select private.is_cashier()) and processed_by = (select auth.uid()))
  );

create policy "size_exchanges_delete_manager"
  on public.size_exchanges for delete
  to authenticated
  using ((select private.is_manager()));

-- =============================================================================
-- 5. Refresh v_variant_catalog View (append new columns at end for PostgreSQL CREATE OR REPLACE compatibility)
-- =============================================================================
create or replace view public.v_variant_catalog
with (security_invoker = true) as
select
  pv.id as variant_id,
  p.id as product_id,
  p.name as product_name,
  p.product_code,
  c.id as category_id,
  c.name as category_name,
  b.id as brand_id,
  b.name as brand_name,
  pv.sku,
  pv.barcode,
  pv.size,
  pv.color,
  pv.cost_price,
  pv.wholesale_price,
  pv.retail_price,
  coalesce(pv.image_url, p.image_url) as image_url,
  coalesce(i.quantity_on_hand, 0) as quantity_on_hand,
  coalesce(i.reserved_quantity, 0) as reserved_quantity,
  coalesce(i.damaged_quantity, 0) as damaged_quantity,
  coalesce(i.reorder_level, 5) as reorder_level,
  pv.is_active,
  p.gender,
  p.size_system,
  p.material,
  pv.min_selling_price
from public.product_variants pv
join public.products p on p.id = pv.product_id
join public.categories c on c.id = p.category_id
left join public.brands b on b.id = p.brand_id
left join public.inventory i on i.variant_id = pv.id;
