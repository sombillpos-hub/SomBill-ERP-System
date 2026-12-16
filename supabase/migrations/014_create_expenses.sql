-- 014_create_expenses.sql
-- Normalized expense categories and business operating expenses for accurate P&L reporting.

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expense_categories_is_active on public.expense_categories (is_active);

drop trigger if exists trg_expense_categories_updated_at on public.expense_categories;
create trigger trg_expense_categories_updated_at
  before update on public.expense_categories
  for each row
  execute function public.set_updated_at();

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_number text not null unique,
  category_id uuid not null references public.expense_categories(id) on delete restrict,
  description text not null,
  amount numeric(12, 2) not null check (amount > 0),
  payment_method text not null default 'cash' check (
    payment_method in ('cash', 'mobile_money', 'bank_transfer', 'card')
  ),
  expense_date date not null default current_date,
  reference_number text,
  receipt_url text,
  notes text,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expenses_category_id on public.expenses (category_id);
create index if not exists idx_expenses_expense_date on public.expenses (expense_date desc);
create index if not exists idx_expenses_recorded_by on public.expenses (recorded_by);

drop trigger if exists trg_expenses_updated_at on public.expenses;
create trigger trg_expenses_updated_at
  before update on public.expenses
  for each row
  execute function public.set_updated_at();
