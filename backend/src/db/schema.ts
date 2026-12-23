/**
 * SomBill ERP — PostgreSQL schema (Drizzle ORM).
 *
 * Multi-tenancy: shared database, shared schema. Every tenant-owned table has `org_id`,
 * and every query in the API is scoped by the `orgId` taken from the verified JWT
 * (see src/plugins/auth.ts → req.auth.orgId). Platform tables (plans, organizations,
 * subscription_invoices, inquiries) are only reachable by the `super_admin` role.
 *
 * Money is numeric(14,2) in the org's base currency (USD by default); the secondary
 * currency (SOS) is a display/tender concern driven by organizations.fx_rate.
 */
import { sql } from 'drizzle-orm'
import {
  pgTable, pgEnum, uuid, text, integer, boolean, timestamp, date, numeric, jsonb, primaryKey, uniqueIndex, index, real,
} from 'drizzle-orm/pg-core'

const money = (name: string) => numeric(name, { precision: 14, scale: 2, mode: 'number' }).notNull().default(0)
const id = () => uuid('id').primaryKey().defaultRandom()
const orgId = () => uuid('org_id').notNull().references(() => organizations.id, { onDelete: 'cascade' })
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow()

/* ───────────────────────── enums ───────────────────────── */
export const roleEnum = pgEnum('role', ['super_admin', 'owner', 'manager', 'cashier', 'accountant', 'inventory', 'sales'])
export const userStatusEnum = pgEnum('user_status', ['active', 'on_leave', 'disabled', 'invited'])
export const orgStatusEnum = pgEnum('org_status', ['active', 'trial', 'suspended', 'pending'])
export const payMethodEnum = pgEnum('pay_method', ['cash', 'evc', 'zaad', 'edahab', 'sahal', 'bank', 'card', 'credit'])
export const accTypeEnum = pgEnum('acc_type', ['asset', 'liability', 'equity', 'revenue', 'expense'])
export const moveTypeEnum = pgEnum('move_type', ['sale', 'purchase', 'transfer_in', 'transfer_out', 'adjustment', 'damaged', 'return', 'count', 'opening'])
export const approvalKindEnum = pgEnum('approval_kind', ['return', 'discount', 'transfer', 'expense', 'credit', 'price', 'journal', 'stock_adjust', 'purchase', 'payroll', 'order'])
export const approvalStatusEnum = pgEnum('approval_status', ['pending', 'approved', 'rejected', 'cancelled'])

/* ───────────────────────── platform ───────────────────────── */
export const plans = pgTable('plans', {
  id: text('id').primaryKey(), // starter | pro | enterprise
  name: text('name').notNull(),
  tagline: text('tagline'),
  monthly: money('monthly'),
  yearly: money('yearly'),
  limits: jsonb('limits').$type<{ branches: number | null; users: number | null; products: number | null; storageGb: number; whatsapp: number | null }>().notNull(),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  color: text('color'),
  active: boolean('active').notNull().default(true),
})

export const organizations = pgTable('organizations', {
  id: id(),
  code: text('code').notNull().unique(), // TN-01040
  name: text('name').notNull(),
  legalName: text('legal_name'),
  slug: text('slug').notNull().unique(),
  industry: text('industry').notNull().default('Retail'),
  city: text('city'),
  region: text('region'),
  phone: text('phone'),
  email: text('email'),
  logoUrl: text('logo_url'),
  tin: text('tin'),
  receiptFooter: text('receipt_footer'),
  planId: text('plan_id').notNull().references(() => plans.id),
  billingCycle: text('billing_cycle').notNull().default('monthly'),
  status: orgStatusEnum('status').notNull().default('trial'),
  baseCurrency: text('base_currency').notNull().default('USD'),
  secondCurrency: text('second_currency').default('SOS'),
  fxRate: numeric('fx_rate', { precision: 14, scale: 4, mode: 'number' }).notNull().default(25700),
  taxRate: real('tax_rate').notNull().default(0),
  trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
  subscriptionExpiresAt: timestamp('subscription_expires_at', { withTimezone: true }),
  graceDays: integer('grace_days').notNull().default(3),
  enabledModules: jsonb('enabled_modules').$type<{ pos: boolean; accounting: boolean; hr: boolean; warehouse: boolean; sales: boolean; ai: boolean }>().notNull().default({ pos: true, accounting: true, hr: true, warehouse: true, sales: true, ai: true }),
  mrr: money('mrr'),
  health: integer('health').notNull().default(100),
  settings: jsonb('settings').$type<Record<string, unknown>>().notNull().default({}),
  setupCompletedAt: timestamp('setup_completed_at', { withTimezone: true }),
  createdAt: createdAt(),
})

export const subscriptionInvoices = pgTable('subscription_invoices', {
  id: id(), orgId: orgId(),
  number: text('number').notNull().unique(),
  planId: text('plan_id').notNull().references(() => plans.id),
  amount: money('amount'),
  status: text('status').notNull(), // paid | pending | open | failed | overdue | refunded | void
  method: text('method'),
  cycle: text('cycle').notNull().default('Monthly'),
  issuedOn: date('issued_on').notNull(),
  dueOn: date('due_on').notNull(),
  // ── billing module (2026-12-21) ──
  lines: jsonb('lines').$type<{ en: string; so: string; qty: number; unit: number; amount: number }[]>().notNull().default([]),
  subtotal: money('subtotal'),
  credit: money('credit'),
  periodStart: date('period_start'),
  periodEnd: date('period_end'),
  kind: text('kind').notNull().default('renewal'), // renewal | upgrade | addon | first | manual
  ref: text('ref'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
}, (t) => [index('sub_inv_org').on(t.orgId, t.issuedOn)])

export const inquiries = pgTable('inquiries', {
  id: id(),
  number: text('number').notNull().unique(),
  name: text('name').notNull(), company: text('company').notNull(), phone: text('phone').notNull(), email: text('email'),
  city: text('city'), type: text('type').notNull(), source: text('source').notNull().default('Website'),
  stage: text('stage').notNull().default('new'), message: text('message'), branches: integer('branches').default(1), value: money('value'),
  createdAt: createdAt(),
})

/* ───────────────────────── org structure & identity ───────────────────────── */
export const branches = pgTable('branches', {
  id: id(), orgId: orgId(),
  code: text('code').notNull(), // hq | bakaara | wh
  name: text('name').notNull(),
  city: text('city'), phone: text('phone'),
  logoUrl: text('logo_url'),
  isWarehouse: boolean('is_warehouse').notNull().default(false),
  isMain: boolean('is_main').notNull().default(false),
  status: text('status').notNull().default('open'),
  monthlyTarget: money('monthly_target'),
  hue: integer('hue').default(0),
  mapX: real('map_x'), mapY: real('map_y'),
  openedOn: date('opened_on'),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('branches_org_code').on(t.orgId, t.code)])

export const users = pgTable('users', {
  id: id(),
  orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }), // null = platform staff
  code: text('code'), // E-101, ACC-02 …
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  avatarUrl: text('avatar_url'),
  role: roleEnum('role').notNull(),
  title: text('title'),
  branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'set null' }),
  passwordHash: text('password_hash'),
  pinHash: text('pin_hash'),
  /** null → role defaults from src/lib/rbac.ts */
  permissions: text('permissions').array(),
  /** approval limits, e.g. { discountPct: 8, expense: 1500, journal: 25000, adjust: 500, po: 15000, credit: 3000 } */
  limits: jsonb('limits').$type<Record<string, number>>().notNull().default({}),
  salary: money('salary'),
  status: userStatusEnum('status').notNull().default('active'),
  twoFactor: boolean('two_factor').notNull().default(false),
  locale: text('locale').notNull().default('so'),
  hue: integer('hue').default(0),
  joinedOn: date('joined_on'),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex('users_email').on(t.email).where(sql`${t.email} is not null`),
  index('users_org').on(t.orgId),
])

export const sessions = pgTable('sessions', {
  id: id(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  refreshHash: text('refresh_hash').notNull(),
  method: text('method').notNull(), // password | pin | otp
  terminal: text('terminal'),
  userAgent: text('user_agent'), ip: text('ip'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  createdAt: createdAt(),
})

export const otpCodes = pgTable('otp_codes', {
  id: id(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  destination: text('destination').notNull(), // phone or email
  channel: text('channel').notNull(), // sms | whatsapp | email
  purpose: text('purpose').notNull(), // login | mfa | reset
  codeHash: text('code_hash').notNull(),
  attempts: integer('attempts').notNull().default(0),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  createdAt: createdAt(),
})

export const docSequences = pgTable('doc_sequences', {
  orgId: orgId(), key: text('key').notNull(), prefix: text('prefix').notNull(), next: integer('next').notNull(), pad: integer('pad').notNull().default(4),
}, (t) => [primaryKey({ columns: [t.orgId, t.key] })])

/* ───────────────────────── catalog ───────────────────────── */
export const categories = pgTable('categories', {
  id: id(), orgId: orgId(), code: text('code').notNull(),
  name: text('name').notNull(), nameSo: text('name_so'), icon: text('icon'), color: text('color'),
  parentId: uuid('parent_id'),
}, (t) => [uniqueIndex('categories_org_code').on(t.orgId, t.code)])

export const brands = pgTable('brands', {
  id: id(), orgId: orgId(), code: text('code').notNull(),
  name: text('name').notNull(), origin: text('origin'), tier: text('tier').default('mid'), hue: integer('hue').default(0),
}, (t) => [uniqueIndex('brands_org_code').on(t.orgId, t.code)])

export const products = pgTable('products', {
  id: id(), orgId: orgId(),
  code: text('code').notNull(), // P-0001
  name: text('name').notNull(),
  brandId: uuid('brand_id').references(() => brands.id, { onDelete: 'set null' }),
  categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
  sku: text('sku').notNull(), barcode: text('barcode'),
  unit: text('unit').notNull().default('pcs'),
  cost: money('cost'), price: money('price'), wholesale: money('wholesale'),
  cartonQty: integer('carton_qty').notNull().default(1),
  reorderLevel: integer('reorder_level').notNull().default(0),
  status: text('status').notNull().default('active'),
  emoji: text('emoji'), hue: integer('hue').default(0),
  imageUrl: text('image_url'), description: text('description'),
  publishedOnline: boolean('published_online').notNull().default(false),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('products_org_sku').on(t.orgId, t.sku), uniqueIndex('products_org_code').on(t.orgId, t.code)])

export const variants = pgTable('variants', {
  id: id(), orgId: orgId(),
  productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  sku: text('sku').notNull(), barcode: text('barcode'),
  size: text('size'), color: text('color'),
  priceOverride: numeric('price_override', { precision: 14, scale: 2, mode: 'number' }),
}, (t) => [uniqueIndex('variants_org_sku').on(t.orgId, t.sku), index('variants_barcode').on(t.orgId, t.barcode)])

export const stockLevels = pgTable('stock_levels', {
  orgId: orgId(),
  variantId: uuid('variant_id').notNull().references(() => variants.id, { onDelete: 'cascade' }),
  branchId: uuid('branch_id').notNull().references(() => branches.id, { onDelete: 'cascade' }),
  qty: integer('qty').notNull().default(0),
  binCode: text('bin_code'),
}, (t) => [primaryKey({ columns: [t.variantId, t.branchId] })])

export const stockMovements = pgTable('stock_movements', {
  id: id(), orgId: orgId(),
  variantId: uuid('variant_id').notNull().references(() => variants.id, { onDelete: 'cascade' }),
  branchId: uuid('branch_id').notNull().references(() => branches.id),
  type: moveTypeEnum('type').notNull(),
  qty: integer('qty').notNull(), balanceAfter: integer('balance_after').notNull(),
  unitCost: numeric('unit_cost', { precision: 14, scale: 2, mode: 'number' }),
  ref: text('ref'), note: text('note'),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: createdAt(),
}, (t) => [index('moves_org_time').on(t.orgId, t.createdAt)])

export const warehouseZones = pgTable('warehouse_zones', {
  id: id(), orgId: orgId(), branchId: uuid('branch_id').notNull().references(() => branches.id, { onDelete: 'cascade' }),
  code: text('code').notNull(), name: text('name').notNull(), nameSo: text('name_so'), kind: text('kind').notNull(),
  capacity: integer('capacity').notNull().default(0), layout: jsonb('layout').$type<{ x: number; y: number; w: number; d: number; h: number; hue: number }>(),
})
export const bins = pgTable('bins', {
  id: id(), orgId: orgId(), zoneId: uuid('zone_id').notNull().references(() => warehouseZones.id, { onDelete: 'cascade' }),
  code: text('code').notNull(), level: integer('level').notNull(), slot: integer('slot').notNull(), fill: integer('fill').notNull().default(0),
  productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
})

export const transfers = pgTable('transfers', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  fromBranchId: uuid('from_branch_id').notNull().references(() => branches.id),
  toBranchId: uuid('to_branch_id').notNull().references(() => branches.id),
  status: text('status').notNull().default('requested'), // requested | approved | in_transit | received | rejected
  note: text('note'),
  requestedBy: uuid('requested_by').references(() => users.id), approvedBy: uuid('approved_by').references(() => users.id),
  dispatchedAt: timestamp('dispatched_at', { withTimezone: true }), receivedAt: timestamp('received_at', { withTimezone: true }),
  createdAt: createdAt(),
})
export const transferLines = pgTable('transfer_lines', {
  id: id(), transferId: uuid('transfer_id').notNull().references(() => transfers.id, { onDelete: 'cascade' }),
  variantId: uuid('variant_id').notNull().references(() => variants.id), qty: integer('qty').notNull(), receivedQty: integer('received_qty'),
})

export const stockCounts = pgTable('stock_counts', {
  id: id(), orgId: orgId(), number: text('number').notNull(), name: text('name').notNull(),
  branchId: uuid('branch_id').notNull().references(() => branches.id), zone: text('zone'),
  status: text('status').notNull().default('running'), // scheduled | running | done
  lines: jsonb('lines').$type<{ variantId: string; expected: number; counted: number | null }[]>().notNull().default([]),
  createdBy: uuid('created_by').references(() => users.id), createdAt: createdAt(), closedAt: timestamp('closed_at', { withTimezone: true }),
})

/* ───────────────────────── parties ───────────────────────── */
export const customers = pgTable('customers', {
  id: id(), orgId: orgId(), code: text('code').notNull(),
  name: text('name').notNull(), phone: text('phone'), email: text('email'),
  type: text('type').notNull().default('retail'), // retail | wholesale
  city: text('city'), tier: text('tier').default('bronze'),
  creditLimit: money('credit_limit'), balance: money('balance'),
  stage: text('stage'), // CRM: lead | active | vip | at_risk | dormant
  ownerId: uuid('owner_id').references(() => users.id, { onDelete: 'set null' }),
  hue: integer('hue').default(0), notes: text('notes'),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('customers_org_code').on(t.orgId, t.code), index('customers_phone').on(t.orgId, t.phone)])

export const suppliers = pgTable('suppliers', {
  id: id(), orgId: orgId(), code: text('code').notNull(),
  name: text('name').notNull(), country: text('country'), flag: text('flag'), contact: text('contact'), phone: text('phone'), email: text('email'),
  terms: text('terms'), leadDays: integer('lead_days').default(7), rating: real('rating').default(0),
  balance: money('balance'), categories: text('categories').array(),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('suppliers_org_code').on(t.orgId, t.code)])

/* ───────────────────────── POS & sales ───────────────────────── */
export const shifts = pgTable('shifts', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  branchId: uuid('branch_id').notNull().references(() => branches.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  terminal: text('terminal'),
  openedAt: timestamp('opened_at', { withTimezone: true }).notNull().defaultNow(), closedAt: timestamp('closed_at', { withTimezone: true }),
  openingFloat: money('opening_float'),
  cashSales: money('cash_sales'), cashRefunds: money('cash_refunds'), payouts: money('payouts'),
  countedCash: numeric('counted_cash', { precision: 14, scale: 2, mode: 'number' }),
  mobileExpected: money('mobile_expected'), mobileConfirmed: numeric('mobile_confirmed', { precision: 14, scale: 2, mode: 'number' }),
  variance: numeric('variance', { precision: 14, scale: 2, mode: 'number' }),
  denominations: jsonb('denominations').$type<Record<string, number>>(),
  status: text('status').notNull().default('open'), // open | pending | approved | flagged
  note: text('note'), reviewedBy: uuid('reviewed_by').references(() => users.id),
})

export const sales = pgTable('sales', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  branchId: uuid('branch_id').notNull().references(() => branches.id),
  shiftId: uuid('shift_id').references(() => shifts.id),
  customerId: uuid('customer_id').references(() => customers.id),
  userId: uuid('user_id').references(() => users.id), // cashier / sales rep
  channel: text('channel').notNull().default('pos'), // pos | wholesale | online
  type: text('type').notNull().default('retail'),
  status: text('status').notNull().default('completed'), // completed | partial | returned | return_pending | exchanged | void
  subtotal: money('subtotal'), discount: money('discount'), tax: money('tax'), total: money('total'), paid: money('paid'), cost: money('cost'),
  currency: text('currency').notNull().default('USD'),
  note: text('note'), clientRef: text('client_ref'), // idempotency key from offline POS
  createdAt: createdAt(),
}, (t) => [uniqueIndex('sales_org_number').on(t.orgId, t.number), uniqueIndex('sales_client_ref').on(t.orgId, t.clientRef).where(sql`${t.clientRef} is not null`), index('sales_org_time').on(t.orgId, t.createdAt)])

export const saleLines = pgTable('sale_lines', {
  id: id(), saleId: uuid('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  variantId: uuid('variant_id').references(() => variants.id), productId: uuid('product_id').references(() => products.id),
  description: text('description').notNull(),
  qty: integer('qty').notNull(), unitPrice: money('unit_price'), discount: money('discount'), unitCost: money('unit_cost'), lineTotal: money('line_total'),
  returnedQty: integer('returned_qty').notNull().default(0),
})

export const salePayments = pgTable('sale_payments', {
  id: id(), saleId: uuid('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  method: payMethodEnum('method').notNull(), amount: money('amount'), tendered: numeric('tendered', { precision: 14, scale: 2, mode: 'number' }),
  phone: text('phone'), ref: text('ref'),
})

export const returns = pgTable('returns', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  saleId: uuid('sale_id').notNull().references(() => sales.id),
  kind: text('kind').notNull().default('return'), // return | exchange
  status: text('status').notNull().default('pending'), // pending | approved | rejected | completed
  reason: text('reason'),
  lines: jsonb('lines').$type<{ saleLineId: string; qty: number; exchangeVariantId?: string }[]>().notNull(),
  refundAmount: money('refund_amount'), refundMethod: payMethodEnum('refund_method'),
  requestedBy: uuid('requested_by').references(() => users.id), approvedBy: uuid('approved_by').references(() => users.id),
  createdAt: createdAt(),
})

export const quotations = pgTable('quotations', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  userId: uuid('user_id').references(() => users.id),
  status: text('status').notNull().default('draft'), // draft | sent | viewed | accepted | converted | expired | rejected
  validUntil: date('valid_until'),
  lines: jsonb('lines').$type<DocLine[]>().notNull(),
  subtotal: money('subtotal'), discount: money('discount'), delivery: money('delivery'), total: money('total'),
  note: text('note'), convertedSaleId: uuid('converted_sale_id'),
  createdAt: createdAt(),
})
export type DocLine = { variantId?: string; productId: string; name: string; qty: number; unitPrice: number; note?: string }

export const deals = pgTable('deals', {
  id: id(), orgId: orgId(), number: text('number').notNull(), title: text('title').notNull(),
  customerId: uuid('customer_id').references(() => customers.id), ownerId: uuid('owner_id').references(() => users.id),
  value: money('value'), stage: text('stage').notNull().default('prospect'), probability: integer('probability').notNull().default(10),
  closeOn: date('close_on'), createdAt: createdAt(),
})

/* ───────────────────────── purchasing ───────────────────────── */
export const purchaseOrders = pgTable('purchase_orders', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id),
  branchId: uuid('branch_id').notNull().references(() => branches.id),
  status: text('status').notNull().default('draft'), // draft | pending_approval | ordered | in_transit | partial | received | cancelled
  expectedOn: date('expected_on'),
  subtotal: money('subtotal'), shipping: money('shipping'), transport: money('transport'), customs: money('customs'), paid: money('paid'),
  note: text('note'), createdBy: uuid('created_by').references(() => users.id), createdAt: createdAt(),
})
export const poLines = pgTable('po_lines', {
  id: id(), poId: uuid('po_id').notNull().references(() => purchaseOrders.id, { onDelete: 'cascade' }),
  variantId: uuid('variant_id').notNull().references(() => variants.id),
  qty: integer('qty').notNull(), unitCost: money('unit_cost'), receivedQty: integer('received_qty').notNull().default(0),
})

/* ───────────────────────── accounting ───────────────────────── */
export const accounts = pgTable('accounts', {
  id: id(), orgId: orgId(), code: text('code').notNull(),
  name: text('name').notNull(), nameSo: text('name_so'), type: accTypeEnum('type').notNull(),
  parentCode: text('parent_code'), isGroup: boolean('is_group').notNull().default(false),
  isSystem: boolean('is_system').notNull().default(false), contra: boolean('contra').notNull().default(false),
  active: boolean('active').notNull().default(true), currency: text('currency').notNull().default('USD'), description: text('description'),
}, (t) => [uniqueIndex('accounts_org_code').on(t.orgId, t.code)])

export const journals = pgTable('journals', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  date: date('date').notNull(), memo: text('memo').notNull(), ref: text('ref'),
  source: text('source').notNull().default('manual'), // pos | sales | purchase | payroll | expense | bank | manual | inventory | opening
  status: text('status').notNull().default('posted'), // draft | pending_approval | posted | reversed
  branchId: uuid('branch_id').references(() => branches.id),
  reversalOf: uuid('reversal_of'),
  createdBy: uuid('created_by').references(() => users.id), approvedBy: uuid('approved_by').references(() => users.id),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('journals_org_number').on(t.orgId, t.number), index('journals_org_date').on(t.orgId, t.date)])

export const journalLines = pgTable('journal_lines', {
  id: id(), journalId: uuid('journal_id').notNull().references(() => journals.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').notNull().references(() => accounts.id),
  debit: money('debit'), credit: money('credit'), memo: text('memo'),
  branchId: uuid('branch_id').references(() => branches.id),
}, (t) => [index('jl_account').on(t.accountId), index('jl_journal').on(t.journalId)])

/** AR (customer) and AP (supplier) open items, for aging. */
export const invoices = pgTable('invoices', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  kind: text('kind').notNull(), // ar | ap
  customerId: uuid('customer_id').references(() => customers.id), supplierId: uuid('supplier_id').references(() => suppliers.id),
  issuedOn: date('issued_on').notNull(), dueOn: date('due_on').notNull(),
  amount: money('amount'), paid: money('paid'),
  status: text('status').notNull().default('open'), // open | partial | paid
  ref: text('ref'), createdAt: createdAt(),
}, (t) => [index('invoices_org_kind').on(t.orgId, t.kind)])

export const payments = pgTable('payments', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  direction: text('direction').notNull(), // in | out
  kind: text('kind').notNull(), // sale | debt | supplier | expense | payroll | refund
  method: payMethodEnum('method').notNull(), amount: money('amount'),
  party: text('party'), customerId: uuid('customer_id').references(() => customers.id), supplierId: uuid('supplier_id').references(() => suppliers.id),
  invoiceId: uuid('invoice_id').references(() => invoices.id), ref: text('ref'), phone: text('phone'),
  status: text('status').notNull().default('completed'),
  createdBy: uuid('created_by').references(() => users.id), createdAt: createdAt(),
})

export const expenses = pgTable('expenses', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  date: date('date').notNull(), category: text('category').notNull(), description: text('description').notNull(),
  branchId: uuid('branch_id').references(() => branches.id), amount: money('amount'), method: payMethodEnum('method').notNull(),
  receiptUrl: text('receipt_url'), status: text('status').notNull().default('pending'), recurring: boolean('recurring').notNull().default(false),
  journalId: uuid('journal_id'),
  createdBy: uuid('created_by').references(() => users.id), approvedBy: uuid('approved_by').references(() => users.id), createdAt: createdAt(),
})

export const payrollRuns = pgTable('payroll_runs', {
  id: id(), orgId: orgId(), number: text('number').notNull(), period: text('period').notNull(), // 2026-12
  status: text('status').notNull().default('draft'), // draft | pending_approval | approved | paid
  gross: money('gross'), deductions: money('deductions'), net: money('net'),
  paidOn: date('paid_on'), journalId: uuid('journal_id'),
  createdBy: uuid('created_by').references(() => users.id), approvedBy: uuid('approved_by').references(() => users.id), createdAt: createdAt(),
}, (t) => [uniqueIndex('payroll_org_period').on(t.orgId, t.period)])

export const payslips = pgTable('payslips', {
  id: id(), runId: uuid('run_id').notNull().references(() => payrollRuns.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id),
  base: money('base'), allowance: money('allowance'), overtime: money('overtime'), bonus: money('bonus'),
  advance: money('advance'), absentDays: integer('absent_days').notNull().default(0), deduction: money('deduction'), net: money('net'),
  method: payMethodEnum('method').notNull().default('bank'),
})

/* ───────────────────────── workflow & comms ───────────────────────── */
export const approvals = pgTable('approvals', {
  id: id(), orgId: orgId(), number: text('number').notNull(),
  kind: approvalKindEnum('kind').notNull(),
  title: text('title').notNull(), detail: text('detail'), amount: money('amount'),
  entityType: text('entity_type'), entityId: uuid('entity_id'),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
  branchId: uuid('branch_id').references(() => branches.id),
  /** who may decide: a permission key, or a role */
  requiredPerm: text('required_perm'),
  urgent: boolean('urgent').notNull().default(false),
  status: approvalStatusEnum('status').notNull().default('pending'),
  requestedBy: uuid('requested_by').references(() => users.id), decidedBy: uuid('decided_by').references(() => users.id),
  decidedAt: timestamp('decided_at', { withTimezone: true }), decisionNote: text('decision_note'),
  createdAt: createdAt(),
}, (t) => [index('approvals_org_status').on(t.orgId, t.status)])

export const notifications = pgTable('notifications', {
  id: id(), orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(), // sale | stock | payment | approval | system | tenant | billing | security | inquiry
  title: text('title').notNull(), body: text('body').notNull(), link: text('link'),
  readAt: timestamp('read_at', { withTimezone: true }), createdAt: createdAt(),
}, (t) => [index('notif_user').on(t.userId, t.createdAt)])

export const activityLogs = pgTable('activity_logs', {
  id: id(), orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(), module: text('module').notNull(), target: text('target'),
  severity: text('severity').notNull().default('info'), ip: text('ip'), device: text('device'),
  meta: jsonb('meta').$type<Record<string, unknown>>(), createdAt: createdAt(),
}, (t) => [index('activity_org_time').on(t.orgId, t.createdAt)])

export const whatsappMessages = pgTable('whatsapp_messages', {
  id: id(), orgId: orgId(),
  toName: text('to_name').notNull(), phone: text('phone').notNull(), template: text('template').notNull(), body: text('body').notNull(),
  status: text('status').notNull().default('queued'), // queued | sent | delivered | read | failed
  ref: text('ref'), providerId: text('provider_id'), createdBy: uuid('created_by').references(() => users.id), createdAt: createdAt(),
})


/* ───────────────────────── subscription & billing (SaaS) ───────────────────────── */
export const subStatusEnum = pgEnum('sub_status', ['trialing', 'active', 'past_due', 'suspended', 'canceled'])

/** One row per tenant: the live subscription state machine. */
export const subscriptions = pgTable('subscriptions', {
  id: id(), orgId: uuid('org_id').notNull().unique().references(() => organizations.id, { onDelete: 'cascade' }),
  planId: text('plan_id').notNull().references(() => plans.id),
  cycle: text('cycle').notNull().default('monthly'), // monthly | yearly
  status: subStatusEnum('status').notNull().default('trialing'),
  currentPeriodStart: date('current_period_start').notNull(),
  currentPeriodEnd: date('current_period_end').notNull(), // renewal date (exclusive)
  trialEndsAt: date('trial_ends_at'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
  scheduledPlanId: text('scheduled_plan_id').references(() => plans.id),
  scheduledCycle: text('scheduled_cycle'),
  autopay: boolean('autopay').notNull().default(true),
  credit: money('credit'),
  couponCode: text('coupon_code'),
  pastDueSince: date('past_due_since'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/** Add-on catalogue (platform-wide). `grants` raise plan limits per unit. */
export const addons = pgTable('addons', {
  id: text('id').primaryKey(), // branch | users5 | wa1000 | storage10 | ai | offline | support
  name: text('name').notNull(), nameSo: text('name_so').notNull(),
  price: money('price'), per: text('per').notNull().default('month'), // month | once
  grants: jsonb('grants').$type<Partial<Record<'branches' | 'users' | 'products' | 'storageGb' | 'whatsapp' | 'terminals', number>>>().notNull().default({}),
  active: boolean('active').notNull().default(true),
})

export const subscriptionAddons = pgTable('subscription_addons', {
  orgId: orgId(), addonId: text('addon_id').notNull().references(() => addons.id),
  qty: integer('qty').notNull().default(1), createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.orgId, t.addonId] })])

/** Per-branch license keys; devices (POS terminals) pair against a license. */
export const branchLicenses = pgTable('branch_licenses', {
  id: id(), orgId: orgId(),
  key: text('key').notNull().unique(),
  branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'set null' }),
  source: text('source').notNull().default('plan'), // plan | addon
  status: text('status').notNull().default('active'), // active | unassigned | suspended
  seats: integer('seats').notNull().default(3),
  activatedOn: date('activated_on'), createdAt: createdAt(),
}, (t) => [index('lic_org').on(t.orgId)])

export const licenseDevices = pgTable('license_devices', {
  id: id(), orgId: orgId(), licenseId: uuid('license_id').notNull().references(() => branchLicenses.id, { onDelete: 'cascade' }),
  name: text('name').notNull(), kind: text('kind').notNull().default('pos'), // pos | tablet | phone
  fingerprint: text('fingerprint'), pairedAt: timestamp('paired_at', { withTimezone: true }).notNull().defaultNow(), lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
})

export const pairingCodes = pgTable('pairing_codes', {
  code: text('code').primaryKey(), orgId: orgId(), licenseId: uuid('license_id').notNull().references(() => branchLicenses.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(), usedAt: timestamp('used_at', { withTimezone: true }),
})

/** Saved payment methods for paying SomBill (mobile wallets, card token, bank). */
export const billingMethods = pgTable('billing_methods', {
  id: id(), orgId: orgId(),
  kind: text('kind').notNull(), // evc | zaad | edahab | sahal | card | bank
  label: text('label').notNull(), msisdn: text('msisdn'), holder: text('holder'), expiry: text('expiry'),
  providerToken: text('provider_token'), isDefault: boolean('is_default').notNull().default(false), verified: boolean('verified').notNull().default(false),
  createdAt: createdAt(),
})

/** Every attempt to collect money for a subscription invoice (USSD push, card, bank). */
export const billingPayments = pgTable('billing_payments', {
  id: id(), orgId: orgId(), invoiceId: uuid('invoice_id').notNull().references(() => subscriptionInvoices.id, { onDelete: 'cascade' }),
  methodId: uuid('method_id').references(() => billingMethods.id, { onDelete: 'set null' }),
  kind: text('kind').notNull(), msisdn: text('msisdn'), amount: money('amount'),
  status: text('status').notNull().default('pending'), // pending | succeeded | failed
  provider: text('provider').notNull(), providerRef: text('provider_ref'), failureCode: text('failure_code'), failureMessage: text('failure_message'),
  createdAt: createdAt(), settledAt: timestamp('settled_at', { withTimezone: true }),
}, (t) => [index('bpay_invoice').on(t.invoiceId)])

/** Collections workflow for unpaid invoices. */
export const dunningCases = pgTable('dunning_cases', {
  id: id(), orgId: orgId(), invoiceId: uuid('invoice_id').notNull().unique().references(() => subscriptionInvoices.id, { onDelete: 'cascade' }),
  stage: text('stage').notNull().default('retry1'), // retry1 | retry2 | final | suspended | recovered
  attempts: integer('attempts').notNull().default(1), nextRetryOn: date('next_retry_on'), lastError: text('last_error'),
  openedOn: date('opened_on').notNull(), closedAt: timestamp('closed_at', { withTimezone: true }),
})

export const coupons = pgTable('coupons', {
  code: text('code').primaryKey(), name: text('name').notNull(), nameSo: text('name_so'),
  kind: text('kind').notNull(), // percent | amount | trial
  value: numeric('value', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  duration: text('duration').notNull().default('once'), months: integer('months'),
  plans: jsonb('plans').$type<string[]>().notNull().default([]),
  maxRedemptions: integer('max_redemptions'), redeemed: integer('redeemed').notNull().default(0),
  expiresOn: date('expires_on'), active: boolean('active').notNull().default(true), createdAt: createdAt(),
})

/** Soft-delete Recycle Bin for ERP-grade governance and 1-click / bulk restore. */
export const recycleBin = pgTable('recycle_bin', {
  id: id(),
  orgId: uuid('org_id').references(() => organizations.id, { onDelete: 'cascade' }),
  branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'set null' }),
  entityType: text('entity_type').notNull(), // product | customer | supplier | invoice | expense | employee | branch | tenant
  entityId: text('entity_id').notNull(),
  label: text('label').notNull(),
  subtitle: text('subtitle'),
  module: text('module').notNull(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
  deletedBy: uuid('deleted_by').references(() => users.id, { onDelete: 'set null' }),
  deletedByName: text('deleted_by_name'),
  deletedAt: timestamp('deleted_at', { withTimezone: true }).notNull().defaultNow(),
  restoredAt: timestamp('restored_at', { withTimezone: true }),
  restoredBy: uuid('restored_by').references(() => users.id, { onDelete: 'set null' }),
}, (t) => [index('recycle_bin_org_idx').on(t.orgId, t.deletedAt)])
