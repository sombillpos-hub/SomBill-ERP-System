-- 011_create_sales.sql
-- Wholesale and retail sales headers, discounts, payment status, and idempotency protection.

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  sale_number text not null unique,
  idempotency_key text unique,
  channel text not null check (channel in ('retail', 'wholesale')),
  customer_id uuid references public.customers(id) on delete set null,
  cashier_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'completed' check (
    status in ('completed', 'partially_paid', 'refunded', 'partially_refunded', 'voided')
  ),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  balance_due numeric(12, 2) not null default 0 check (balance_due >= 0),
  notes text,
  sale_date timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_sales_customer_id on public.sales (customer_id);
create index if not exists idx_sales_cashier_id on public.sales (cashier_id);
create index if not exists idx_sales_channel on public.sales (channel);
create index if not exists idx_sales_status on public.sales (status);
create index if not exists idx_sales_sale_date on public.sales (sale_date desc);

drop trigger if exists trg_sales_updated_at on public.sales;
create trigger trg_sales_updated_at
  before update on public.sales
  for each row
  execute function public.set_updated_at();

-- Generated sales receipts for POS printing and receipt history
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique,
  sale_id uuid not null unique references public.sales(id) on delete cascade,
  issued_by uuid not null references public.profiles(id) on delete restrict,
  printed_count integer not null default 0 check (printed_count >= 0),
  last_printed_at timestamptz,
  receipt_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_receipts_sale_id on public.receipts (sale_id);
create index if not exists idx_receipts_issued_by on public.receipts (issued_by);
create index if not exists idx_receipts_created_at on public.receipts (created_at desc);

drop trigger if exists trg_receipts_updated_at on public.receipts;
create trigger trg_receipts_updated_at
  before update on public.receipts
  for each row
  execute function public.set_updated_at();
