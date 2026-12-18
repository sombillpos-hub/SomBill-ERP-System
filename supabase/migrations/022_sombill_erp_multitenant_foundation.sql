-- 022_sombill_erp_multitenant_foundation.sql
-- SomBill ERP System — Multi-Tenant SaaS ERP Core:
-- 1. Expands system roles to 6 roles (super_admin, manager, cashier, accountant, inventory_manager, sales_person)
-- 2. Adds Multi-Tenant SaaS tables (subscription_plans, organizations, subscriptions, branches)
-- 3. Adds organization_id / branch_id tenant isolation columns & generic variant attributes
-- 4. Adds Multi-Branch Stock Transfers, Double-Entry Accounting (Chart of Accounts & Journals), and HR & Payroll
-- 5. Adds private multi-tenant RBAC helper functions and tenant-scoped RLS policies

-- =============================================================================
-- 1. Expand Roles to 6 ERP Roles
-- =============================================================================
alter table public.roles
  drop constraint if exists roles_name_check;

alter table public.roles
  add constraint roles_name_check check (
    name in (
      'super_admin',
      'manager',
      'cashier',
      'accountant',
      'inventory_manager',
      'sales_person'
    )
  );

insert into public.roles (name, description)
values
  ('super_admin', 'Platform owner: manages organizations/tenants, subscription plans, billing, and system-wide analytics'),
  ('accountant', 'Financial controller: chart of accounts, journal entries, expenses, payables/receivables, payroll, and statements'),
  ('inventory_manager', 'Warehouse & stock controller: multi-branch stock, inter-branch transfers, purchasing, suppliers, and alerts'),
  ('sales_person', 'Sales & CRM representative: wholesale sales, proforma quotations, customer outreach, and targets')
on conflict (name) do nothing;

-- =============================================================================
-- 2. Multi-Tenant SaaS Tables (Plans, Organizations, Subscriptions, Branches)
-- =============================================================================
create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  price_monthly numeric(12, 2) not null default 0 check (price_monthly >= 0),
  price_yearly numeric(12, 2) not null default 0 check (price_yearly >= 0),
  max_branches integer not null default 1 check (max_branches > 0),
  max_users integer not null default 5 check (max_users > 0),
  max_products integer not null default 500 check (max_products > 0),
  features jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_subscription_plans_updated_at on public.subscription_plans;
create trigger trg_subscription_plans_updated_at
  before update on public.subscription_plans
  for each row
  execute function public.set_updated_at();

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  business_type text not null default 'general' check (
    business_type in (
      'general',
      'retail',
      'wholesale',
      'supermarket',
      'fashion',
      'shoes',
      'electronics',
      'pharmacy',
      'hardware'
    )
  ),
  phone text,
  email text,
  address text,
  logo_url text,
  currency_code text not null default 'USD',
  currency_symbol text not null default '$',
  status text not null default 'trial' check (
    status in ('trial', 'active', 'suspended', 'cancelled')
  ),
  owner_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_organizations_status on public.organizations (status);
create index if not exists idx_organizations_owner_id on public.organizations (owner_id);

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at
  before update on public.organizations
  for each row
  execute function public.set_updated_at();

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  status text not null default 'trialing' check (
    status in ('trialing', 'active', 'past_due', 'cancelled')
  ),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_organization_id on public.subscriptions (organization_id);
create index if not exists idx_subscriptions_plan_id on public.subscriptions (plan_id);
create index if not exists idx_subscriptions_status on public.subscriptions (status);

drop trigger if exists trg_subscriptions_updated_at on public.subscriptions;
create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row
  execute function public.set_updated_at();

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  code text not null,
  phone text,
  address text,
  is_main boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_branches_org_code unique (organization_id, code)
);

create index if not exists idx_branches_organization_id on public.branches (organization_id);
create index if not exists idx_branches_is_active on public.branches (is_active);

drop trigger if exists trg_branches_updated_at on public.branches;
create trigger trg_branches_updated_at
  before update on public.branches
  for each row
  execute function public.set_updated_at();

-- =============================================================================
-- 3. Tenant & Branch Columns on Existing Operational Tables + Flexible Variants
-- =============================================================================
alter table public.profiles
  add column if not exists organization_id uuid references public.organizations(id) on delete set null,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

create index if not exists idx_profiles_organization_id on public.profiles (organization_id);
create index if not exists idx_profiles_branch_id on public.profiles (branch_id);

alter table public.business_settings
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.categories
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.brands
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.products
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

-- Make product_variants universal for any business type (shoes, electronics, pharmacy, supermarket, etc.)
alter table public.product_variants
  add column if not exists unit text not null default 'pcs',
  add column if not exists attributes jsonb not null default '{}'::jsonb;

alter table public.suppliers
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.purchases
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.inventory
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.customers
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.sales
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.payments
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.expenses
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.returns
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.stock_movements
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.audit_logs
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.notifications
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.whatsapp_messages
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade;

alter table public.cashier_shifts
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

alter table public.quotations
  add column if not exists organization_id uuid references public.organizations(id) on delete cascade,
  add column if not exists branch_id uuid references public.branches(id) on delete set null;

create index if not exists idx_products_organization_id on public.products (organization_id);
create index if not exists idx_inventory_org_branch on public.inventory (organization_id, branch_id);
create index if not exists idx_sales_org_branch on public.sales (organization_id, branch_id);
create index if not exists idx_purchases_org_branch on public.purchases (organization_id, branch_id);
create index if not exists idx_customers_organization_id on public.customers (organization_id);
create index if not exists idx_suppliers_organization_id on public.suppliers (organization_id);
create index if not exists idx_expenses_org_branch on public.expenses (organization_id, branch_id);
create index if not exists idx_audit_logs_organization_id on public.audit_logs (organization_id);

-- =============================================================================
-- 4. Multi-Branch Stock Transfers
-- =============================================================================
create table if not exists public.stock_transfers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  transfer_number text not null unique,
  from_branch_id uuid not null references public.branches(id) on delete restrict,
  to_branch_id uuid not null references public.branches(id) on delete restrict,
  status text not null default 'draft' check (
    status in ('draft', 'in_transit', 'received', 'cancelled')
  ),
  notes text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  received_by uuid references public.profiles(id) on delete set null,
  received_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_stock_transfers_diff_branches check (from_branch_id <> to_branch_id)
);

create index if not exists idx_stock_transfers_org_id on public.stock_transfers (organization_id);
create index if not exists idx_stock_transfers_from_branch on public.stock_transfers (from_branch_id);
create index if not exists idx_stock_transfers_to_branch on public.stock_transfers (to_branch_id);
create index if not exists idx_stock_transfers_status on public.stock_transfers (status);

drop trigger if exists trg_stock_transfers_updated_at on public.stock_transfers;
create trigger trg_stock_transfers_updated_at
  before update on public.stock_transfers
  for each row
  execute function public.set_updated_at();

create table if not exists public.stock_transfer_items (
  id uuid primary key default gen_random_uuid(),
  transfer_id uuid not null references public.stock_transfers(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_transfer_items_transfer_id on public.stock_transfer_items (transfer_id);
create index if not exists idx_stock_transfer_items_variant_id on public.stock_transfer_items (variant_id);

-- =============================================================================
-- 5. Accounting Module (Chart of Accounts, Journal Entries & Journal Lines)
-- =============================================================================
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  code text not null,
  name text not null,
  account_type text not null check (
    account_type in ('asset', 'liability', 'equity', 'revenue', 'expense')
  ),
  parent_id uuid references public.accounts(id) on delete set null,
  is_system boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_accounts_org_code unique (organization_id, code)
);

create index if not exists idx_accounts_organization_id on public.accounts (organization_id);
create index if not exists idx_accounts_type on public.accounts (account_type);
create index if not exists idx_accounts_parent_id on public.accounts (parent_id);

drop trigger if exists trg_accounts_updated_at on public.accounts;
create trigger trg_accounts_updated_at
  before update on public.accounts
  for each row
  execute function public.set_updated_at();

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  entry_number text not null unique,
  entry_date date not null default current_date,
  description text not null,
  reference_type text,
  reference_id uuid,
  status text not null default 'draft' check (status in ('draft', 'posted', 'voided')),
  created_by uuid not null references public.profiles(id) on delete restrict,
  posted_by uuid references public.profiles(id) on delete set null,
  posted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_entries_org_id on public.journal_entries (organization_id);
create index if not exists idx_journal_entries_entry_date on public.journal_entries (entry_date desc);
create index if not exists idx_journal_entries_status on public.journal_entries (status);

drop trigger if exists trg_journal_entries_updated_at on public.journal_entries;
create trigger trg_journal_entries_updated_at
  before update on public.journal_entries
  for each row
  execute function public.set_updated_at();

create table if not exists public.journal_lines (
  id uuid primary key default gen_random_uuid(),
  journal_entry_id uuid not null references public.journal_entries(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete restrict,
  debit numeric(12, 2) not null default 0 check (debit >= 0),
  credit numeric(12, 2) not null default 0 check (credit >= 0),
  description text,
  created_at timestamptz not null default now(),
  constraint chk_journal_line_debit_or_credit check (
    (debit > 0 and credit = 0) or (credit > 0 and debit = 0)
  )
);

create index if not exists idx_journal_lines_entry_id on public.journal_lines (journal_entry_id);
create index if not exists idx_journal_lines_account_id on public.journal_lines (account_id);

-- =============================================================================
-- 6. HR & Payroll Module
-- =============================================================================
create table if not exists public.hr_employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null,
  employee_code text not null,
  full_name text not null,
  job_title text not null,
  department text,
  phone text,
  email text,
  base_salary numeric(12, 2) not null default 0 check (base_salary >= 0),
  hire_date date not null default current_date,
  status text not null default 'active' check (status in ('active', 'on_leave', 'terminated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_hr_employees_org_code unique (organization_id, employee_code)
);

create index if not exists idx_hr_employees_org_id on public.hr_employees (organization_id);
create index if not exists idx_hr_employees_branch_id on public.hr_employees (branch_id);
create index if not exists idx_hr_employees_profile_id on public.hr_employees (profile_id);

drop trigger if exists trg_hr_employees_updated_at on public.hr_employees;
create trigger trg_hr_employees_updated_at
  before update on public.hr_employees
  for each row
  execute function public.set_updated_at();

create table if not exists public.payroll_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  period_year integer not null check (period_year >= 2020),
  period_month integer not null check (period_month between 1 and 12),
  status text not null default 'draft' check (status in ('draft', 'approved', 'paid')),
  total_gross numeric(12, 2) not null default 0 check (total_gross >= 0),
  total_deductions numeric(12, 2) not null default 0 check (total_deductions >= 0),
  total_net numeric(12, 2) not null default 0 check (total_net >= 0),
  created_by uuid not null references public.profiles(id) on delete restrict,
  approved_by uuid references public.profiles(id) on delete set null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_payroll_runs_org_period unique (organization_id, period_year, period_month)
);

create index if not exists idx_payroll_runs_org_id on public.payroll_runs (organization_id);

drop trigger if exists trg_payroll_runs_updated_at on public.payroll_runs;
create trigger trg_payroll_runs_updated_at
  before update on public.payroll_runs
  for each row
  execute function public.set_updated_at();

create table if not exists public.payroll_items (
  id uuid primary key default gen_random_uuid(),
  payroll_run_id uuid not null references public.payroll_runs(id) on delete cascade,
  employee_id uuid not null references public.hr_employees(id) on delete restrict,
  base_salary numeric(12, 2) not null check (base_salary >= 0),
  bonuses numeric(12, 2) not null default 0 check (bonuses >= 0),
  deductions numeric(12, 2) not null default 0 check (deductions >= 0),
  net_pay numeric(12, 2) not null check (net_pay >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  constraint uq_payroll_items_run_employee unique (payroll_run_id, employee_id)
);

create index if not exists idx_payroll_items_run_id on public.payroll_items (payroll_run_id);
create index if not exists idx_payroll_items_employee_id on public.payroll_items (employee_id);

-- =============================================================================
-- 7. Multi-Tenant Private RBAC Helpers & RLS on New Tables
-- =============================================================================
create or replace function private.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.organization_id
  from public.profiles p
  where p.id = auth.uid()
    and p.is_active = true
  limit 1;
$$;

create or replace function private.has_role(target_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.id = auth.uid()
      and p.is_active = true
      and r.name = target_role
  );
$$;

create or replace function private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role('super_admin');
$$;

-- Update is_active_staff() to recognize all 6 ERP roles
create or replace function private.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.id = auth.uid()
      and p.is_active = true
      and r.name in (
        'super_admin',
        'manager',
        'cashier',
        'accountant',
        'inventory_manager',
        'sales_person'
      )
  );
$$;

revoke all on function private.current_org_id() from public, anon;
revoke all on function private.has_role(text) from public, anon;
revoke all on function private.is_super_admin() from public, anon;

grant execute on function private.current_org_id() to authenticated;
grant execute on function private.has_role(text) to authenticated;
grant execute on function private.is_super_admin() to authenticated;

-- Enable RLS on all 12 new ERP tables
alter table public.subscription_plans enable row level security;
alter table public.organizations enable row level security;
alter table public.subscriptions enable row level security;
alter table public.branches enable row level security;
alter table public.stock_transfers enable row level security;
alter table public.stock_transfer_items enable row level security;
alter table public.accounts enable row level security;
alter table public.journal_entries enable row level security;
alter table public.journal_lines enable row level security;
alter table public.hr_employees enable row level security;
alter table public.payroll_runs enable row level security;
alter table public.payroll_items enable row level security;

-- Subscription Plans: active plans readable by authenticated users; Super Admin manages
create policy "subscription_plans_select_active"
  on public.subscription_plans for select
  to authenticated
  using (is_active = true or (select private.is_super_admin()));

create policy "subscription_plans_manage_super_admin"
  on public.subscription_plans for all
  to authenticated
  using ((select private.is_super_admin()))
  with check ((select private.is_super_admin()));

-- Organizations: Super Admin manages all; staff can read own organization; Manager updates own
create policy "organizations_select_own_or_super_admin"
  on public.organizations for select
  to authenticated
  using ((select private.is_super_admin()) or id = (select private.current_org_id()));

create policy "organizations_manage_super_admin"
  on public.organizations for all
  to authenticated
  using ((select private.is_super_admin()))
  with check ((select private.is_super_admin()));

create policy "organizations_update_own_manager"
  on public.organizations for update
  to authenticated
  using ((select private.is_manager()) and id = (select private.current_org_id()))
  with check ((select private.is_manager()) and id = (select private.current_org_id()));

-- Subscriptions: Super Admin manages; own Manager can read
create policy "subscriptions_select_own_or_super_admin"
  on public.subscriptions for select
  to authenticated
  using (
    (select private.is_super_admin())
    or ((select private.is_manager()) and organization_id = (select private.current_org_id()))
  );

create policy "subscriptions_manage_super_admin"
  on public.subscriptions for all
  to authenticated
  using ((select private.is_super_admin()))
  with check ((select private.is_super_admin()));

-- Branches: tenant staff read own org branches; Manager / Super Admin manage
create policy "branches_select_tenant_staff"
  on public.branches for select
  to authenticated
  using ((select private.is_super_admin()) or organization_id = (select private.current_org_id()));

create policy "branches_manage_manager"
  on public.branches for all
  to authenticated
  using (
    (select private.is_super_admin())
    or ((select private.is_manager()) and organization_id = (select private.current_org_id()))
  )
  with check (
    (select private.is_super_admin())
    or ((select private.is_manager()) and organization_id = (select private.current_org_id()))
  );

-- Stock Transfers: Manager, Inventory Manager, or Super Admin within tenant
create policy "stock_transfers_manage_inventory_or_manager"
  on public.stock_transfers for all
  to authenticated
  using (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('inventory_manager')))
    )
  )
  with check (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('inventory_manager')))
    )
  );

create policy "stock_transfer_items_manage_inventory_or_manager"
  on public.stock_transfer_items for all
  to authenticated
  using (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.stock_transfers st
      where st.id = stock_transfer_items.transfer_id
        and st.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('inventory_manager')))
    )
  )
  with check (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.stock_transfers st
      where st.id = stock_transfer_items.transfer_id
        and st.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('inventory_manager')))
    )
  );

-- Accounting (Accounts, Journal Entries, Journal Lines): Manager, Accountant, or Super Admin
create policy "accounts_manage_finance"
  on public.accounts for all
  to authenticated
  using (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );

create policy "journal_entries_manage_finance"
  on public.journal_entries for all
  to authenticated
  using (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );

create policy "journal_lines_manage_finance"
  on public.journal_lines for all
  to authenticated
  using (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.journal_entries je
      where je.id = journal_lines.journal_entry_id
        and je.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.journal_entries je
      where je.id = journal_lines.journal_entry_id
        and je.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );

-- HR & Payroll: Manager, Accountant (for payroll), or Super Admin within tenant
create policy "hr_employees_manage_hr"
  on public.hr_employees for all
  to authenticated
  using (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );

create policy "payroll_runs_manage_hr"
  on public.payroll_runs for all
  to authenticated
  using (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or (
      organization_id = (select private.current_org_id())
      and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );

create policy "payroll_items_manage_hr"
  on public.payroll_items for all
  to authenticated
  using (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.payroll_runs pr
      where pr.id = payroll_items.payroll_run_id
        and pr.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  )
  with check (
    (select private.is_super_admin())
    or exists (
      select 1
      from public.payroll_runs pr
      where pr.id = payroll_items.payroll_run_id
        and pr.organization_id = (select private.current_org_id())
        and ((select private.is_manager()) or (select private.has_role('accountant')))
    )
  );
