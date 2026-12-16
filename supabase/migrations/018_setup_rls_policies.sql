-- 018_setup_rls_policies.sql
-- Enables Row Level Security on every public table and defines least-privilege policies
-- for the two initial roles: manager and cashier.

-- =============================================================================
-- 1. Private RBAC helper schema (non-exposed schema prevents direct Data API calls)
-- =============================================================================
create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon;
grant usage on schema private to authenticated;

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
      and r.name in ('manager', 'cashier')
  );
$$;

create or replace function private.is_manager()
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
      and r.name = 'manager'
  );
$$;

create or replace function private.is_cashier()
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
      and r.name = 'cashier'
  );
$$;

revoke all on function private.is_active_staff() from public, anon;
revoke all on function private.is_manager() from public, anon;
revoke all on function private.is_cashier() from public, anon;

grant execute on function private.is_active_staff() to authenticated;
grant execute on function private.is_manager() to authenticated;
grant execute on function private.is_cashier() to authenticated;

-- =============================================================================
-- 2. Enable RLS on ALL public tables
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.business_settings enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.inventory enable row level security;
alter table public.customers enable row level security;
alter table public.sales enable row level security;
alter table public.receipts enable row level security;
alter table public.sale_items enable row level security;
alter table public.payments enable row level security;
alter table public.expense_categories enable row level security;
alter table public.expenses enable row level security;
alter table public.returns enable row level security;
alter table public.return_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.audit_logs enable row level security;

-- =============================================================================
-- 3. Profiles & Roles & Business Settings
-- =============================================================================
-- Profiles: Managers manage all profiles; Cashiers can only read their own profile
-- (prevents self-escalation of role_id, is_active, or permissions).
create policy "profiles_select_own_or_manager"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_manager()));

create policy "profiles_insert_manager"
  on public.profiles for insert
  to authenticated
  with check ((select private.is_manager()));

create policy "profiles_update_manager"
  on public.profiles for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "profiles_delete_manager"
  on public.profiles for delete
  to authenticated
  using ((select private.is_manager()));

-- Roles: Active staff can read role names
create policy "roles_select_staff"
  on public.roles for select
  to authenticated
  using ((select private.is_active_staff()));

-- Business Settings: Active staff can read (for receipts/currency); only Manager updates
create policy "business_settings_select_staff"
  on public.business_settings for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "business_settings_insert_manager"
  on public.business_settings for insert
  to authenticated
  with check ((select private.is_manager()));

create policy "business_settings_update_manager"
  on public.business_settings for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- =============================================================================
-- 4. Product Catalog & Inventory (Categories, Brands, Products, Variants, Inventory)
-- =============================================================================
-- Active staff can read catalog and stock for POS; only Managers can modify.
create policy "categories_select_staff"
  on public.categories for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "categories_manage_manager"
  on public.categories for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "brands_select_staff"
  on public.brands for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "brands_manage_manager"
  on public.brands for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "products_select_staff"
  on public.products for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "products_manage_manager"
  on public.products for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "product_images_select_staff"
  on public.product_images for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "product_images_manage_manager"
  on public.product_images for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "product_variants_select_staff"
  on public.product_variants for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "product_variants_manage_manager"
  on public.product_variants for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "inventory_select_staff"
  on public.inventory for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "inventory_manage_manager"
  on public.inventory for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- =============================================================================
-- 5. Purchasing & Suppliers (Manager ONLY — Cashiers have zero access)
-- =============================================================================
create policy "suppliers_manage_manager"
  on public.suppliers for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "purchases_manage_manager"
  on public.purchases for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "purchase_items_manage_manager"
  on public.purchase_items for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- =============================================================================
-- 6. Customers (Active staff can view; Cashiers can create if active; Manager full access)
-- =============================================================================
create policy "customers_select_staff"
  on public.customers for select
  to authenticated
  using ((select private.is_active_staff()));

create policy "customers_insert_staff"
  on public.customers for insert
  to authenticated
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and created_by = (select auth.uid())
    )
  );

create policy "customers_update_manager"
  on public.customers for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "customers_delete_manager"
  on public.customers for delete
  to authenticated
  using ((select private.is_manager()));

-- =============================================================================
-- 7. Sales & Sale Items (Manager: all; Cashier: own sales only)
-- =============================================================================
create policy "sales_select_manager_or_own_cashier"
  on public.sales for select
  to authenticated
  using (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and cashier_id = (select auth.uid())
    )
  );

create policy "sales_insert_staff"
  on public.sales for insert
  to authenticated
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and cashier_id = (select auth.uid())
    )
  );

create policy "sales_update_manager"
  on public.sales for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "sales_delete_manager"
  on public.sales for delete
  to authenticated
  using ((select private.is_manager()));

create policy "receipts_select_manager_or_own_cashier"
  on public.receipts for select
  to authenticated
  using (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and issued_by = (select auth.uid())
    )
  );

create policy "receipts_insert_staff"
  on public.receipts for insert
  to authenticated
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and issued_by = (select auth.uid())
    )
  );

create policy "receipts_update_manager_or_own_cashier"
  on public.receipts for update
  to authenticated
  using (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and issued_by = (select auth.uid())
    )
  )
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and issued_by = (select auth.uid())
    )
  );

create policy "receipts_delete_manager"
  on public.receipts for delete
  to authenticated
  using ((select private.is_manager()));

create policy "sale_items_select_manager_or_own_cashier"
  on public.sale_items for select
  to authenticated
  using (
    (select private.is_manager())
    or exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.cashier_id = (select auth.uid())
    )
  );

create policy "sale_items_insert_manager_or_own_cashier"
  on public.sale_items for insert
  to authenticated
  with check (
    (select private.is_manager())
    or exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.cashier_id = (select auth.uid())
    )
  );

create policy "sale_items_update_manager"
  on public.sale_items for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "sale_items_delete_manager"
  on public.sale_items for delete
  to authenticated
  using ((select private.is_manager()));

-- =============================================================================
-- 8. Payments (Manager: all; Cashier: own inbound customer payments only)
-- =============================================================================
create policy "payments_select_manager_or_own_inbound"
  on public.payments for select
  to authenticated
  using (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and direction = 'inbound'
      and recorded_by = (select auth.uid())
    )
  );

create policy "payments_insert_manager_or_own_inbound"
  on public.payments for insert
  to authenticated
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and direction = 'inbound'
      and recorded_by = (select auth.uid())
    )
  );

create policy "payments_update_manager"
  on public.payments for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "payments_delete_manager"
  on public.payments for delete
  to authenticated
  using ((select private.is_manager()));

-- =============================================================================
-- 9. Expense Categories & Expenses (Manager ONLY — Cashiers have zero access)
-- =============================================================================
create policy "expense_categories_manage_manager"
  on public.expense_categories for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "expenses_manage_manager"
  on public.expenses for all
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

-- =============================================================================
-- 10. Returns & Return Items (Manager: full; Cashier: request pending returns only)
-- =============================================================================
create policy "returns_select_manager_or_own_cashier"
  on public.returns for select
  to authenticated
  using (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and requested_by = (select auth.uid())
    )
  );

create policy "returns_insert_manager_or_cashier_pending"
  on public.returns for insert
  to authenticated
  with check (
    (select private.is_manager())
    or (
      (select private.is_cashier())
      and requested_by = (select auth.uid())
      and status = 'pending_approval'
      and approved_by is null
    )
  );

create policy "returns_update_manager"
  on public.returns for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "returns_delete_manager"
  on public.returns for delete
  to authenticated
  using ((select private.is_manager()));

create policy "return_items_select_manager_or_own_cashier"
  on public.return_items for select
  to authenticated
  using (
    (select private.is_manager())
    or exists (
      select 1
      from public.returns r
      where r.id = return_items.return_id
        and r.requested_by = (select auth.uid())
    )
  );

create policy "return_items_insert_manager_or_own_cashier"
  on public.return_items for insert
  to authenticated
  with check (
    (select private.is_manager())
    or exists (
      select 1
      from public.returns r
      where r.id = return_items.return_id
        and r.requested_by = (select auth.uid())
        and r.status = 'pending_approval'
    )
  );

create policy "return_items_manage_manager"
  on public.return_items for update
  to authenticated
  using ((select private.is_manager()))
  with check ((select private.is_manager()));

create policy "return_items_delete_manager"
  on public.return_items for delete
  to authenticated
  using ((select private.is_manager()));

-- =============================================================================
-- 11. Stock Movements & Audit Logs (Immutable ledgers — Manager read, no update/delete)
-- =============================================================================
create policy "stock_movements_select_manager"
  on public.stock_movements for select
  to authenticated
  using ((select private.is_manager()));

create policy "stock_movements_insert_manager"
  on public.stock_movements for insert
  to authenticated
  with check ((select private.is_manager()));

create policy "audit_logs_select_manager"
  on public.audit_logs for select
  to authenticated
  using ((select private.is_manager()));

create policy "audit_logs_insert_staff"
  on public.audit_logs for insert
  to authenticated
  with check (
    (select private.is_active_staff())
    and (actor_id = (select auth.uid()) or actor_id is null)
  );

-- =============================================================================
-- 12. Secure Reporting & POS Views (security_invoker = true respects caller RLS)
-- =============================================================================
create or replace view public.v_variant_catalog
with (security_invoker = true) as
select
  pv.id as variant_id,
  p.id as product_id,
  p.name as product_name,
  p.product_code,
  c.id as category_id,
  c.name as category_name,
  b.id as brand_id,
  b.name as brand_name,
  pv.sku,
  pv.barcode,
  pv.size,
  pv.color,
  pv.cost_price,
  pv.wholesale_price,
  pv.retail_price,
  coalesce(pv.image_url, p.image_url) as image_url,
  coalesce(i.quantity_on_hand, 0) as quantity_on_hand,
  coalesce(i.reserved_quantity, 0) as reserved_quantity,
  coalesce(i.damaged_quantity, 0) as damaged_quantity,
  coalesce(i.reorder_level, 5) as reorder_level,
  pv.is_active
from public.product_variants pv
join public.products p on p.id = pv.product_id
join public.categories c on c.id = p.category_id
left join public.brands b on b.id = p.brand_id
left join public.inventory i on i.variant_id = pv.id;

create or replace view public.v_low_stock_variants
with (security_invoker = true) as
select *
from public.v_variant_catalog
where is_active = true
  and quantity_on_hand <= reorder_level;
