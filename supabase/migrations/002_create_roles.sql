-- 002_create_roles.sql
-- System roles (manager and cashier only), cashier granular permissions, and business settings.

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name in ('manager', 'cashier')),
  description text,
  created_at timestamptz not null default now()
);

-- Link profiles to roles
alter table public.profiles
  add column if not exists role_id uuid references public.roles(id) on delete restrict;

-- Optional per-user permission overrides (e.g., cashier discount/return/partial-payment rights)
alter table public.profiles
  add column if not exists permissions jsonb not null default '{
    "can_apply_discount": false,
    "max_discount_percent": 0,
    "can_process_returns": false,
    "can_accept_partial_payment": false,
    "can_register_customers": true
  }'::jsonb;

create index if not exists idx_profiles_role_id on public.profiles (role_id);

-- Singleton-style business settings table for Manager System Settings
create table if not exists public.business_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null default 'Shoes Business',
  business_phone text,
  business_email text,
  business_address text,
  currency_code text not null default 'USD',
  currency_symbol text not null default '$',
  receipt_header text,
  receipt_footer text default 'Thank you for your business!',
  default_low_stock_threshold integer not null default 5 check (default_low_stock_threshold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_business_settings_updated_at on public.business_settings;
create trigger trg_business_settings_updated_at
  before update on public.business_settings
  for each row
  execute function public.set_updated_at();

-- Ensure baseline roles exist immediately for foreign key integrity
insert into public.roles (name, description)
values
  ('manager', 'Full access to business management, inventory, purchasing, financials, employees, and reports'),
  ('cashier', 'POS sales operations, product search, payments, receipts, personal sales history, and permitted returns')
on conflict (name) do nothing;
