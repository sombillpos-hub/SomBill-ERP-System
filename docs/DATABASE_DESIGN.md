# Database Design

## Database Platform

- **Engine:** Supabase PostgreSQL
- **Schema Management:** 21 ordered SQL migrations under `supabase/migrations/` (`001`–`021`) + `supabase/storage/buckets.sql`
- **Type Safety:** Generated TypeScript types synced to `shared/types/database.types.ts` after pushing to Supabase

## Implemented Tables (35 Tables + 3 Secure Views across 21 Migrations)

| # | Migration File | Tables Created | Key Design Notes |
|---|---|---|---|
| 001 | `001_create_profiles.sql` | `profiles` | 1:1 with `auth.users`, `is_active`, shared `public.set_updated_at()` trigger |
| 002 | `002_create_roles.sql` | `roles`, `business_settings` | Enforces `manager` & `cashier` roles, links `profiles.role_id` + `permissions` JSONB |
| 003 | `003_create_categories.sql` | `categories` | Unique `name` & `slug`, active flag |
| 004 | `004_create_brands.sql` | `brands` | Unique `name` & `slug`, active flag |
| 005 | `005_create_products.sql` | `products`, `product_images` | Base shoe model linked to category & brand, unique `product_code`, plus multi-image gallery |
| 006 | `006_create_product_variants.sql` | `product_variants` | Unique `sku`, optional unique `barcode`, `size`, `color`, `cost_price`, `wholesale_price`, `retail_price`, unique `(product_id, size, color)` |
| 007 | `007_create_suppliers.sql` | `suppliers` | Supplier directory & `current_balance` (accounts payable) |
| 008 | `008_create_purchases.sql` | `purchases`, `purchase_items` | Purchase orders, landed costs (`shipping_cost`, `transport_cost`, `other_costs`), `quantity_ordered`/`quantity_received` |
| 009 | `009_create_inventory.sql` | `inventory` | Non-negative `quantity_on_hand`, `reserved_quantity`, `damaged_quantity`, `reorder_level`, auto-initialized via trigger on variant insert |
| 010 | `010_create_customers.sql` | `customers` | `retail`/`wholesale` types, `credit_limit`, `current_balance` (accounts receivable) |
| 011 | `011_create_sales.sql` | `sales`, `receipts` | `retail`/`wholesale` channel, `idempotency_key`, discounts, balances, plus POS receipts & print tracking |
| 012 | `012_create_sale_items.sql` | `sale_items` | Variant line items with `unit_cost_snapshot` for accurate historical profit |
| 013 | `013_create_payments.sql` | `payments` | `inbound` (customer/sale) & `outbound` (supplier/purchase) with `idempotency_key` and direction check constraint |
| 014 | `014_create_expenses.sql` | `expense_categories`, `expenses` | Normalized expense categories & operating expenses by date and payment method |
| 015 | `015_create_returns.sql` | `returns`, `return_items` | Return approval workflow (`pending_approval` → `approved`/`rejected`/`completed`) and `resellable`/`damaged` item condition |
| 016 | `016_create_stock_movements.sql` | `stock_movements` | Immutable ledger (`purchase_in`, `sale_out`, `return_in`, `adjustment_in`, `adjustment_out`, `damaged_out`) |
| 017 | `017_create_audit_logs.sql` | `audit_logs` | Immutable security & transaction audit trail (`old_values`/`new_values` JSONB) |
| 018 | `018_setup_rls_policies.sql` | `private.*` helpers, RLS, `v_variant_catalog`, `v_low_stock_variants` | Enables RLS on all core tables + `security_invoker = true` POS & low-stock views |
| 019 | `019_create_notifications_whatsapp_otp.sql` | `notifications`, `whatsapp_messages`, `password_reset_otps`, `website_inquiries` | Real-time notifications (`supabase_realtime`), WhatsApp delivery logs, SHA-256 OTPs, public inquiries |
| 020 | `020_create_enterprise_modules.sql` | `cashier_shifts`, `held_carts`, `quotations`, `quotation_items`, `currency_rates`, `v_dead_stock_variants` | Cash drawer reconciliation, POS held carts, wholesale proforma quotations, multi-currency, dead-stock view |
| 021 | `021_shoe_domain_enhancements.sql` | `shoe_packs`, `shoe_pack_items`, `size_exchanges` + footwear columns | Carton/dozen size-run packs, 1-click POS size exchanges, gender/size_system/material & `min_selling_price` |

## Security & Integrity Highlights

- All monetary columns use `numeric(12, 2)` with `CHECK` constraints (`>= 0` or `> 0`).
- Every foreign key column is explicitly indexed for fast joins and deletes.
- `inventory.quantity_on_hand >= 0` prevents invalid stock reductions at the database level.
- `sales.idempotency_key` and `payments.idempotency_key` prevent duplicate POS or payment submissions.
- `private.is_manager()`, `private.is_cashier()`, and `private.is_active_staff()` live in a non-exposed `private` schema (`SECURITY DEFINER`, `SET search_path = ''`), and all RLS policies use `TO authenticated` + `(select auth.uid())` caching.
