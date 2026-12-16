-- 010_create_customers.sql
-- Retail and wholesale customer profiles, credit limits, and outstanding balances (accounts receivable).

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  customer_type text not null default 'retail' check (customer_type in ('retail', 'wholesale')),
  business_name text,
  phone text,
  email text,
  address text,
  credit_limit numeric(12, 2) not null default 0 check (credit_limit >= 0),
  current_balance numeric(12, 2) not null default 0 check (current_balance >= 0),
  notes text,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_customers_full_name on public.customers (full_name);
create index if not exists idx_customers_phone on public.customers (phone) where phone is not null;
create index if not exists idx_customers_customer_type on public.customers (customer_type);
create index if not exists idx_customers_is_active on public.customers (is_active);
create index if not exists idx_customers_created_by on public.customers (created_by);

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
  before update on public.customers
  for each row
  execute function public.set_updated_at();
