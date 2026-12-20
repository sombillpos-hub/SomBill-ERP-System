# SomBill ERP — Backend + API

Backend-ka dhab ah ee isku xira dhammaan dashboards-ka SomBill (Super Admin, Manager/Owner, Cashier, Sales Person, Accountant, Inventory Manager, Website, Onboarding) iyo database PostgreSQL.
*The real backend that connects every SomBill dashboard to a PostgreSQL database.*

| | |
|---|---|
| Runtime | Node.js 22 · TypeScript (strict) |
| HTTP | Fastify 5 · Zod 4 validation · OpenAPI 3 (Swagger UI at `/docs`) |
| Database | PostgreSQL 16 · Drizzle ORM · SQL migrations in `drizzle/` |
| Auth | JWT access (15 min) + rotating refresh tokens · scrypt-hashed passwords & PINs · OTP (SMS / WhatsApp / email) · manager PIN override |
| Realtime | Server-Sent Events (`/api/v1/events`) |
| Tests | Vitest — 20 end-to-end flow tests against a real database |

---

## 1. Bilow degdeg ah · Quick start

### Docker (ugu fudud)
```bash
docker compose up -d                       # Postgres + API → http://localhost:4000/docs
docker compose run --rm seed               # xogta tijaabada (Hodan Fashion + 56 tenants)
```

### Local (Node 22 + PostgreSQL 16)
```bash
cp .env.example .env                       # beddel JWT_SECRET
npm install
npm run db:reset                           # migrate + seed
npm run dev                                # http://localhost:4000/docs
npm test                                   # 20 tests (uses database sombill_test)
```

### Akoonnada tijaabada · Demo logins (password `SomBill@2026`)
| Dashboard | Email | PIN |
|---|---|---|
| Super Admin | admin@sombill.so | — |
| Manager / Owner | hodan@hodanfashion.so | 1234 (manager override) |
| Cashier | ayaan@hodanfashion.so | **2580** (POS: org `hodan-fashion`, branch `hq`) |
| Sales Person | mahad@hodanfashion.so | 7070 |
| Accountant | naima@hodanfashion.so | — |
| Inventory Manager | yusuf@hodanfashion.so | — |

The seed uses **the same deterministic generator as the dashboards** (`seed/fixtures/*.ts` are copies of the dashboards' `src/data/*.ts`), so products, SKUs, customers, invoice numbers (INV-264820…), suppliers, transfers, shifts and approvals match what the UI already shows. Dates shift so the newest mock day = the day you seed.

---

## 2. Naqshadda · Architecture

```
src/
  app.ts               Fastify, CORS, helmet, rate-limit, Swagger, error format
  db/schema.ts         43 tables · db/migrate.ts
  plugins/auth.ts      JWT → req.auth, guards: can(perm) · roles() · superAdmin · branchScope()
  lib/
    ledger.ts          double-entry posting engine (every event posts in the same transaction)
    stock.ts           locked stock moves + movement ledger (no overselling)
    approvals.ts       generic approval workflow + handlers per kind
    notify.ts          notifications fan-out (by user / role / permission / branch) + activity log
    seq.ts             document numbers per tenant (INV-26…, PO-26…, TR-26…, JE-…)
    rbac.ts            permissions + role defaults + approval limits
    messaging.ts       OTP + WhatsApp providers (console by default, WhatsApp Cloud API ready)
    provision.ts       new tenant = org + main branch + owner + chart of accounts
  modules/             auth · public · platform · org · catalog · inventory · purchasing ·
                       sales (POS) · accounting · payroll · approvals · dashboards
seed/                  demo data (same as the dashboards)
client/sombill-api.ts  drop-in fetch client for the React dashboards
openapi.json           generated spec (npm run openapi)
```

**Multi-tenant:** one database, every tenant table has `org_id`; the org id comes only from the signed JWT, never from the request. A new signup can never see another tenant's data (covered by a test).

**Lacagta & buugaagta · Money & books:** amounts are `numeric(14,2)` in the base currency (USD) with an org FX rate for SOS. Every business event writes its journal in the same DB transaction, so the **trial balance always balances** and AR / AP / inventory sub-ledgers tie to the GL (the tests check this after every flow).

| Event | Journal |
|---|---|
| POS / wholesale sale | Dr Cash / EVC / Zaad / eDahab / Sahal / Bank / AR · Cr Retail or Wholesale Sales (+ Sales Tax) · Dr COGS · Cr Inventory |
| Return / exchange | Dr Sales Returns · Cr tender · Dr Inventory · Cr COGS |
| Goods received (GRN) | Dr Inventory (goods + freight + customs) · Cr AP · Cr Accrued landed costs — and weighted-average cost update |
| Supplier / debt payment | Dr AP · Cr bank — / — Dr wallet · Cr AR |
| Expense | Dr expense account by category · Cr wallet |
| Damage / count / transfer | Dr/Cr Shrinkage ↔ Inventory (shops vs warehouse) |
| Shift over/short | Dr 6100 / Cr Cash (or Cr Other Income) |
| Payroll | Dr Salaries · Cr Staff Advances · Cr bank / EVC / Zaad / cash |

---

## 3. Doorarka & oggolaanshaha · Roles, permissions, limits

| Role | Default permissions | Default limits |
|---|---|---|
| owner | everything | none |
| manager | everything | discount 30 % · approve ≤ $25k |
| cashier | pos, discount, customers | discount 5 % (Ayaan: 10 %) |
| accountant | cost, expenses, accounting, payroll, reports | expense $1.5k · journal $25k |
| inventory | cost, products, stock, transfers, purchases | adjustment $500 · PO $15k |
| sales | pos, discount, quotes, whatsapp, customers | discount 8 % · credit $3k |

Per-user overrides live in `users.permissions` / `users.limits` (Manager → Employees). Anything above a limit becomes an **approval** instead of an error: returns, discounts, credit-limit raises, transfers, expenses, journals, stock write-offs, POs, price changes, payroll. When a manager approves in the Approvals Center the change is applied atomically and the requester is notified. At the POS the manager can also type their PIN (`POST /auth/override`) to approve on the spot.

---

## 4. Endpoints per dashboard (all under `/api/v1`, full list at `/docs`)

**All dashboards** — `POST /auth/login` · `/auth/pin` · `/auth/otp/request` · `/auth/otp/verify` · `/auth/refresh` · `/auth/logout` · `GET /auth/me` · `GET /notifications` · `POST /notifications/read-all` · `GET /events` (SSE) · `GET /branches` (branch switcher)

**Website / Onboarding** — `GET /public/store-info` · `POST /public/inquiries` · `POST /public/tenants` (free trial) · `GET /public/catalog` · `GET /public/products/:id` · `PATCH /organization` (wizard steps) · `POST /branches` · `POST /staff` · `POST /catalog/products` (variant matrix) · `POST /inventory/adjustments` (opening stock)

**Super Admin** — `GET /platform/overview` · `/platform/tenants` (+ `PATCH` suspend / change plan) · `/platform/plans` · `/platform/invoices` · `/platform/inquiries` · `/platform/audit`

**Manager / Owner** — `GET /dashboard/overview` · `/approvals` + `POST /approvals/:id/decide` · products, categories, brands · inventory, transfers · suppliers, purchase orders · sales, quotations, customers · payments, expenses, accounting, reports · `/payroll/*` · `/whatsapp/*` · `/staff` · `/activity` · `/organization`

**Cashier** — `GET /dashboard/cashier` · `/pos/shifts/current|open|close|payout` · `GET /catalog/lookup?code=` (scanner) · `POST /pos/sales` (split tenders, offline-safe `clientRef`) · `POST /auth/override` · `GET /sales/:id` (receipt) · `POST /sales/:id/whatsapp` · `POST /pos/returns` (return / 1-click size exchange) · `GET|POST /customers`

**Sales Person** — `GET /dashboard/sales-rep` · `POST /sales/orders` · `/quotations` + `/quotations/:id/convert` · `/deals` (pipeline) · `/customers` + `/customers/:id/payments` · `/whatsapp/send`

**Accountant** — `/accounting/accounts` · `/accounting/journals` (+ `/post`, `/reverse`) · `/accounting/ledger?account=` · `/reports/trial-balance|profit-loss|balance-sheet|cash-flow|receivables|payables|zakat` · `/pos/shifts` + `/review` · `/expenses` · `/payments` · `/suppliers/:id/pay` · `/payroll/*` · `POST /accounting/close` (month-end lock)

**Inventory Manager** — `/inventory/stock` · `/inventory/movements` · `/inventory/adjustments` · `/inventory/transfers` (+ `dispatch`, `receive`, `reject`) · `/inventory/counts` (+ `close`) · `/inventory/warehouse` · `/inventory/alerts` (reorder, broken size runs, dead stock) · `/inventory/valuation` · `/purchase-orders` (+ `receive` landed cost) · `/suppliers`

Error shape everywhere: `{ "error": { "code": "discount_over_limit", "message": "…", "details": {…} } }`.

---

## 5. Ku xirida dashboards-ka · Connecting a dashboard

1. Copy `client/sombill-api.ts` to the dashboard as `src/lib/api.ts`, set `VITE_API_URL=http://localhost:4000/api/v1`.
2. Replace the zustand `login()` mock with `auth.login(...)` (or `auth.pin(...)` on the Cashier login).
3. Swap each `src/data/mock.ts` import for a TanStack Query hook, e.g.
   ```ts
   const { data } = useQuery({ queryKey: ['products', q], queryFn: () => api.get('/catalog/products', { q }) })
   ```
4. Hook the bell to `api.events((type, data) => …)` for live notifications.

The website's `src/lib/api.ts` already mirrors `/public/*` — change each mock function to `fetch()` of the same path.

---

## 6. Production notes
- Set a long random `JWT_SECRET`, `OTP_ECHO=false`, and your dashboard origins in `CORS_ORIGINS`.
- OTP / WhatsApp: set `WHATSAPP_PROVIDER=cloud` + `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_ID`; add your SMS aggregator in `src/lib/messaging.ts`.
- Running more than one API instance: replace the in-process event bus (`src/lib/events.ts`) with Redis pub/sub.
- Schema changes: edit `src/db/schema.ts` → `npm run db:generate` → `npm run db:migrate`.
- Backups: standard `pg_dump`; every tenant is just rows with its `org_id`.
