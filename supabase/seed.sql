-- supabase/seed.sql
-- Baseline SomBill ERP System seed data (roles, SaaS subscription plans, and default expense categories).

-- 1. All 6 Multi-Tenant SaaS ERP Roles
insert into public.roles (name, description)
values
  ('super_admin', 'Platform owner: manages organizations/tenants, subscription plans, billing, and system-wide analytics'),
  ('manager', 'Company owner/manager: full access to branches, catalog, inventory, purchasing, sales, accounting, HR, reports, and settings'),
  ('cashier', 'POS sales operations, product search, shifts, payments, receipts, personal sales history, and permitted returns'),
  ('accountant', 'Financial controller: chart of accounts, journal entries, expenses, payables/receivables, payroll, and financial statements'),
  ('inventory_manager', 'Warehouse & stock controller: multi-branch stock, transfers, purchasing, suppliers, and low/dead-stock alerts'),
  ('sales_person', 'Sales & CRM representative: wholesale sales, proforma quotations, customer outreach, and sales targets')
on conflict (name) do nothing;

-- 2. Default SaaS Subscription Plans
insert into public.subscription_plans (
  name,
  slug,
  description,
  price_monthly,
  price_yearly,
  max_branches,
  max_users,
  max_products,
  features
)
values
  (
    'Starter',
    'starter',
    'For single-branch retail shops getting started with POS & inventory',
    29.00,
    290.00,
    1,
    5,
    1000,
    '{"pos": true, "whatsapp": false, "accounting": false, "hr_payroll": false}'::jsonb
  ),
  (
    'Business Pro',
    'business-pro',
    'For growing multi-branch retail & wholesale businesses',
    79.00,
    790.00,
    5,
    25,
    10000,
    '{"pos": true, "whatsapp": true, "accounting": true, "hr_payroll": true}'::jsonb
  ),
  (
    'Enterprise',
    'enterprise',
    'Unlimited scale for multi-branch distribution and enterprise chains',
    199.00,
    1990.00,
    50,
    200,
    100000,
    '{"pos": true, "whatsapp": true, "accounting": true, "hr_payroll": true, "priority_support": true}'::jsonb
  )
on conflict (slug) do nothing;

-- 3. Baseline expense categories for structured P&L reporting
insert into public.expense_categories (name, description)
values
  ('Rent', 'Shop and warehouse rent'),
  ('Utilities', 'Electricity, water, and internet'),
  ('Salaries', 'Employee wages and commissions'),
  ('Transport & Logistics', 'Local delivery and transport costs'),
  ('Packaging & Supplies', 'Bags, boxes, receipt rolls, and shop supplies'),
  ('Marketing', 'Advertising and promotions'),
  ('Maintenance', 'Shop repairs and equipment upkeep'),
  ('Other', 'Miscellaneous operating expenses')
on conflict (name) do nothing;
