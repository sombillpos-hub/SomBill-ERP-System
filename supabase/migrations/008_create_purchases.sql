-- 008_create_purchases.sql
-- Purchase orders, landed costs (shipping/transport/other), goods receiving, and purchase line items.

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  purchase_number text not null unique,
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  status text not null default 'draft' check (
    status in ('draft', 'ordered', 'partially_received', 'received', 'cancelled')
  ),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  shipping_cost numeric(12, 2) not null default 0 check (shipping_cost >= 0),
  transport_cost numeric(12, 2) not null default 0 check (transport_cost >= 0),
  other_costs numeric(12, 2) not null default 0 check (other_costs >= 0),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  balance_due numeric(12, 2) not null default 0 check (balance_due >= 0),
  purchase_date timestamptz not null default now(),
  expected_delivery_date date,
  received_at timestamptz,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_purchases_supplier_id on public.purchases (supplier_id);
create index if not exists idx_purchases_status on public.purchases (status);
create index if not exists idx_purchases_purchase_date on public.purchases (purchase_date desc);
create index if not exists idx_purchases_created_by on public.purchases (created_by);

drop trigger if exists trg_purchases_updated_at on public.purchases;
create trigger trg_purchases_updated_at
  before update on public.purchases
  for each row
  execute function public.set_updated_at();

create table if not exists public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity_ordered integer not null check (quantity_ordered > 0),
  quantity_received integer not null default 0 check (
    quantity_received >= 0 and quantity_received <= quantity_ordered
  ),
  unit_cost numeric(12, 2) not null check (unit_cost >= 0),
  landed_unit_cost numeric(12, 2) not null default 0 check (landed_unit_cost >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_purchase_items_purchase_id on public.purchase_items (purchase_id);
create index if not exists idx_purchase_items_variant_id on public.purchase_items (variant_id);

drop trigger if exists trg_purchase_items_updated_at on public.purchase_items;
create trigger trg_purchase_items_updated_at
  before update on public.purchase_items
  for each row
  execute function public.set_updated_at();
