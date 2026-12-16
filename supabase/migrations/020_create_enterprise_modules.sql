-- 020_create_enterprise_modules.sql
-- Enterprise modules: Cashier shifts (cash drawer reconciliation), POS held carts,
-- wholesale quotations (proforma invoices), multi-currency rates, and dead-stock analytics view.

-- =============================================================================
-- 1. Cashier Shifts (Cash Drawer Opening/Closing & Variance Reconciliation)
-- =============================================================================
create table if not exists public.cashier_shifts (
  id uuid primary key default gen_random_uuid(),
  cashier_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'open' check (status in ('open', 'closed')),
  opening_cash numeric(12, 2) not null default 0 check (opening_cash >= 0),
  expected_cash numeric(12, 2) not null default 0 check (expected_cash >= 0),
  expected_mobile_money numeric(12, 2) not null default 0 check (expected_mobile_money >= 0),
  closing_cash_counted numeric(12, 2) check (closing_cash_counted is null or closing_cash_counted >= 0),
  cash_variance numeric(12, 2),
  notes text,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce at most ONE open shift per cashier at any time
create unique index if not exists uq_cashier_shifts_one_open_per_cashier
  on public.cashier_shifts (cashier_id)
  where status = 'open';

create index if not exists idx_cashier_shifts_cashier_id on public.cashier_shifts (cashier_id);
create index if not exists idx_cashier_shifts_status on public.cashier_shifts (status);
create index if not exists idx_cashier_shifts_opened_at on public.cashier_shifts (opened_at desc);
create index if not exists idx_cashier_shifts_reviewed_by on public.cashier_shifts (reviewed_by);

drop trigger if exists trg_cashier_shifts_updated_at on public.cashier_shifts;
create trigger trg_cashier_shifts_updated_at
  before update on public.cashier_shifts
  for each row
  execute function public.set_updated_at();

-- =============================================================================
-- 2. POS Held / Parked Carts
-- =============================================================================
create table if not exists public.held_carts (
  id uuid primary key default gen_random_uuid(),
  cashier_id uuid not null references public.profiles(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  label text not null,
  items jsonb not null default '[]'::jsonb,
  notes text,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_held_carts_cashier_id on public.held_carts (cashier_id);
create index if not exists idx_held_carts_customer_id on public.held_carts (customer_id) where customer_id is not null;
create index if not exists idx_held_carts_expires_at on public.held_carts (expires_at);

drop trigger if exists trg_held_carts_updated_at on public.held_carts;
create trigger trg_held_carts_updated_at
  before update on public.held_carts
  for each row
  execute function public.set_updated_at();

-- =============================================================================
-- 3. Wholesale Quotations / Proforma Invoices
-- =============================================================================
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text not null unique,
  customer_id uuid not null references public.customers(id) on delete restrict,
  status text not null default 'draft' check (
    status in ('draft', 'sent', 'accepted', 'rejected', 'expired', 'converted')
  ),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  valid_until date,
  converted_sale_id uuid references public.sales(id) on delete set null,
  notes text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quotations_customer_id on public.quotations (customer_id);
create index if not exists idx_quotations_status on public.quotations (status);
create index if not exists idx_quotations_created_by on public.quotations (created_by);
create index if not exists idx_quotations_converted_sale_id on public.quotations (converted_sale_id) where converted_sale_id is not null;

drop trigger if exists trg_quotations_updated_at on public.quotations;
create trigger trg_quotations_updated_at
  before update on public.quotations
  for each row
  execute function public.set_updated_at();

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_quotation_items_quotation_id on public.quotation_items (quotation_id);
create index if not exists idx_quotation_items_variant_id on public.quotation_items (variant_id);

-- =============================================================================
-- 4. Multi-Currency Exchange Rates (e.g., USD <-> SLSH / SOS)
-- =============================================================================
create table if not exists public.currency_rates (
  id uuid primary key default gen_random_uuid(),
  base_currency text not null default 'USD',
  target_currency text not null,
  exchange_rate numeric(14, 4) not null check (exchange_rate > 0),
  is_active boolean not null default true,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_currency_rates_pair unique (base_currency, target_currency)
);

create index if not exists idx_currency_rates_updated_by on public.currency_rates (updated_by);

drop trigger if exists trg_currency_rates_updated_at on public.currency_rates;
create trigger trg_currency_rates_updated_at
  before update on public.currency_rates
  for each row
  execute function public.set_updated_at();

-- =============================================================================
-- 5. Row Level Security Policies
-- =============================================================================
alter table public.cashier_shifts enable row level security;
alter table public.held_carts enable row level security;
alter table public.quotations enable row level security;
alter table public.quotation_items enable row level security;
alter table public.currency_rates enable row level security;

-- Cashier Shifts: Manager sees/manages all; Cashier manages only their own shift
create policy "cashier_shifts_select_manager_or_own"
  on public.cashier_shifts for select
  to authenticated
  using (
    (select private.is_manager())
    or ((select private.is_cashier()) and cashier_id = (select auth.uid()))
  );

create policy "cashier_shifts_insert_manager_or_own"
  on public.cashier_shifts for insert
  to authenticated
  with check (
    (select private.is_manager())
    or ((select private.is_cashier()) and cashier_id = (select auth.uid()))
  );

create policy "cashier_shifts_update_manager_or_own"
  on public.cashier_shifts for update
  to authenticated
  using (
    (select private.is_manager())
    or ((select private.is_cashier()) and cashier_id = (select auth.uid()))
  )
  with check (
    (select private.is_manager())
    or ((select private.is_cashier()) and cashier_id = (select auth.uid()))
  );

-- Held Carts: Staff manages their own held carts (Manager can view all)
create policy "held_carts_select_own_or_manager"
  on public.held_carts for select
  to authenticated
  using (
    (select private.is_manager())
    or ((select private.is_active_staff()) and cashier_id = (select auth.uid()))
  );

create policy "held_carts_insert_own"
  on public.held_carts for insert
  to authenticated
  with check (
    (select private.is_active_staff())
    and cashier_id = (select auth.uid())
  );

create policy "held_carts_update_own"
  on public.held_carts for update
  to authenticated
  using (
    (select private.is_active_staff())
    and cashier_id = (select auth.uid())
  )
  with check (
    (select private.is_active_staff())
    and cashier_id = (select auth.uid())
  );

create policy "held_carts_delete_own_or_manager"
  on public.held_carts for delete
  to authenticated
  using (
    (select private.is_manager())
    or ((select private.is_active_staff()) and cashier_id = (select auth.uid()))
  );

-- Quotations & Quotation Items: Manager ONLY (wholesale operations)
create policy "quotations_manage_manager"
  on public.quotations for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "quotation_items_manage_manager"
  on public.quotation_items for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- Currency Rates: Active staff can read (for POS & receipts); only Manager updates
create policy "currency_rates_select_staff"
  on public.currency_rates for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "currency_rates_manage_manager"
  on public.currency_rates for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- =============================================================================
-- 6. Dead-Stock Analytics View (security_invoker = true)
-- =============================================================================
create or replace view public.v_dead_stock_variants
with (security_invoker = true) as
select
  vc.variant_id,
  vc.product_id,
  vc.product_name,
  vc.sku,
  vc.size,
  vc.color,
  vc.quantity_on_hand,
  vc.cost_price,
  vc.retail_price,
  max(s.sale_date) as last_sold_at
from public.v_variant_catalog vc
left join public.sale_items si on si.variant_id = vc.variant_id
left join public.sales s on s.id = si.sale_id and s.status in ('completed', 'partially_paid')
where vc.is_active = true
  and vc.quantity_on_hand > 0
group by
  vc.variant_id,
  vc.product_id,
  vc.product_name,
  vc.sku,
  vc.size,
  vc.color,
  vc.quantity_on_hand,
  vc.cost_price,
  vc.retail_price
having max(s.sale_date) is null or max(s.sale_date) < (now() - interval '30 days');
