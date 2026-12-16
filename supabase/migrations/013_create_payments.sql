-- 013_create_payments.sql
-- Customer (inbound) and supplier (outbound) payments supporting cash, mobile money, partial, and split payments.

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_number text not null unique,
  idempotency_key text unique,
  direction text not null check (direction in ('inbound', 'outbound')),
  sale_id uuid references public.sales(id) on delete set null,
  purchase_id uuid references public.purchases(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  payment_method text not null check (
    payment_method in ('cash', 'mobile_money', 'bank_transfer', 'card')
  ),
  amount numeric(12, 2) not null check (amount > 0),
  reference_number text,
  notes text,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint chk_payment_direction_links check (
    (direction = 'inbound' and purchase_id is null and supplier_id is null and (sale_id is not null or customer_id is not null))
    or
    (direction = 'outbound' and sale_id is null and customer_id is null and (purchase_id is not null or supplier_id is not null))
  )
);

create index if not exists idx_payments_direction on public.payments (direction);
create index if not exists idx_payments_sale_id on public.payments (sale_id) where sale_id is not null;
create index if not exists idx_payments_purchase_id on public.payments (purchase_id) where purchase_id is not null;
create index if not exists idx_payments_customer_id on public.payments (customer_id) where customer_id is not null;
create index if not exists idx_payments_supplier_id on public.payments (supplier_id) where supplier_id is not null;
create index if not exists idx_payments_recorded_by on public.payments (recorded_by);
create index if not exists idx_payments_paid_at on public.payments (paid_at desc);
