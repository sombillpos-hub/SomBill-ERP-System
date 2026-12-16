-- 016_create_stock_movements.sql
-- Immutable stock movement ledger recording every stock increase, decrease, return, damage, or adjustment.

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  movement_type text not null check (
    movement_type in (
      'purchase_in',
      'sale_out',
      'return_in',
      'adjustment_in',
      'adjustment_out',
      'damaged_out'
    )
  ),
  quantity_change integer not null check (quantity_change <> 0),
  quantity_before integer not null check (quantity_before >= 0),
  quantity_after integer not null check (quantity_after >= 0),
  unit_cost numeric(12, 2) check (unit_cost is null or unit_cost >= 0),
  reference_type text check (
    reference_type is null or reference_type in ('purchase', 'sale', 'return', 'adjustment')
  ),
  reference_id uuid,
  notes text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_movements_variant_id on public.stock_movements (variant_id);
create index if not exists idx_stock_movements_type on public.stock_movements (movement_type);
create index if not exists idx_stock_movements_reference on public.stock_movements (reference_type, reference_id);
create index if not exists idx_stock_movements_created_by on public.stock_movements (created_by);
create index if not exists idx_stock_movements_created_at on public.stock_movements (created_at desc);
