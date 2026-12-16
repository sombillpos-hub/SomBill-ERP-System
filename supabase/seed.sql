-- supabase/seed.sql
-- Baseline system seed data (no fake business transactions or mock inventory).

-- 1. Ensure the two initial system roles exist
insert into public.roles (name, description)
values
  ('manager', 'Full access to business management, inventory, purchasing, financials, employees, and reports'),
  ('cashier', 'POS sales operations, product search, payments, receipts, personal sales history, and permitted returns')
on conflict (name) do nothing;

-- 2. Initialize default business settings row if none exists
insert into public.business_settings (
  business_name,
  currency_code,
  currency_symbol,
  receipt_footer,
  default_low_stock_threshold
)
select
  'Shoes Business Management System',
  'USD',
  '$',
  'Thank you for shopping with us!',
  5
where not exists (select 1 from public.business_settings);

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
