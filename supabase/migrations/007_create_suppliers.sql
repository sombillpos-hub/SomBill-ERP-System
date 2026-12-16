-- 007_create_suppliers.sql
-- Shoe suppliers and outstanding supplier balances (accounts payable).

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_person text,
  phone text,
  email text,
  address text,
  notes text,
  current_balance numeric(12, 2) not null default 0 check (current_balance >= 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_suppliers_name on public.suppliers (name);
create index if not exists idx_suppliers_is_active on public.suppliers (is_active);
create index if not exists idx_suppliers_created_by on public.suppliers (created_by);

drop trigger if exists trg_suppliers_updated_at on public.suppliers;
create trigger trg_suppliers_updated_at
  before update on public.suppliers
  for each row
  execute function public.set_updated_at();
