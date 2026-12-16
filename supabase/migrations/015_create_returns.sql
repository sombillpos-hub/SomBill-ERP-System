-- 015_create_returns.sql
-- Sales returns, refund tracking, manager approval workflow, and returned variant items.

create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(),
  return_number text not null unique,
  sale_id uuid not null references public.sales(id) on delete restrict,
  customer_id uuid references public.customers(id) on delete set null,
  status text not null default 'pending_approval' check (
    status in ('pending_approval', 'approved', 'rejected', 'completed')
  ),
  refund_amount numeric(12, 2) not null default 0 check (refund_amount >= 0),
  refund_method text check (
    refund_method is null or refund_method in ('cash', 'mobile_money', 'bank_transfer', 'store_credit')
  ),
  reason text not null,
  notes text,
  requested_by uuid not null references public.profiles(id) on delete restrict,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_returns_sale_id on public.returns (sale_id);
create index if not exists idx_returns_customer_id on public.returns (customer_id);
create index if not exists idx_returns_status on public.returns (status);
create index if not exists idx_returns_requested_by on public.returns (requested_by);
create index if not exists idx_returns_approved_by on public.returns (approved_by);

drop trigger if exists trg_returns_updated_at on public.returns;
create trigger trg_returns_updated_at
  before update on public.returns
  for each row
  execute function public.set_updated_at();

create table if not exists public.return_items (
  id uuid primary key default gen_random_uuid(),
  return_id uuid not null references public.returns(id) on delete cascade,
  sale_item_id uuid not null references public.sale_items(id) on delete restrict,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_refund_amount numeric(12, 2) not null check (unit_refund_amount >= 0),
  condition text not null default 'resellable' check (condition in ('resellable', 'damaged')),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_return_items_return_id on public.return_items (return_id);
create index if not exists idx_return_items_sale_item_id on public.return_items (sale_item_id);
create index if not exists idx_return_items_variant_id on public.return_items (variant_id);
