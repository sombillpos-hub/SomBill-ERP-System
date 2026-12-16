-- 009_create_inventory.sql
-- Variant-level stock quantities, reorder thresholds, and damaged counts.
-- Enforces non-negative stock at the database level to prevent invalid stock reductions.

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null unique references public.product_variants(id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  damaged_quantity integer not null default 0 check (damaged_quantity >= 0),
  reorder_level integer not null default 5 check (reorder_level >= 0),
  last_restocked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inventory_variant_id on public.inventory (variant_id);
create index if not exists idx_inventory_low_stock on public.inventory (quantity_on_hand, reorder_level);

drop trigger if exists trg_inventory_updated_at on public.inventory;
create trigger trg_inventory_updated_at
  before update on public.inventory
  for each row
  execute function public.set_updated_at();

-- Automatically initialize an inventory row whenever a new product variant is created
create or replace function public.init_variant_inventory()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.inventory (variant_id, quantity_on_hand)
  values (new.id, 0)
  on conflict (variant_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_product_variants_init_inventory on public.product_variants;
create trigger trg_product_variants_init_inventory
  after insert on public.product_variants
  for each row
  execute function public.init_variant_inventory();
