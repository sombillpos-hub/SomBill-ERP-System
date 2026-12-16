# API Documentation

## Architecture

All backend endpoints are implemented as **Vercel Serverless Functions** inside `api/`.

- **Base URL:** `/api`
- **Format:** JSON (`application/json`)
- **Validation:** Zod schemas (`shared/schemas/` + `api/_lib/validation.ts`)
- **Authentication:** Supabase Bearer JWT verified via `api/_lib/auth.ts`
- **Authorization:** Role and permission checks via `api/_lib/permissions.ts`

## Planned Endpoint Modules

- `/api/auth/profile` — Authenticated user profile and role retrieval
- `/api/products`, `/api/products/[id]` — Products and variants CRUD
- `/api/categories` — Product categories
- `/api/brands` — Product brands
- `/api/inventory`, `/api/inventory/adjustments` — Stock queries and adjustments
- `/api/purchases`, `/api/purchases/[id]` — Purchase orders and goods receiving
- `/api/suppliers` — Supplier management
- `/api/sales`, `/api/sales/[id]`, `/api/sales/returns` — Wholesale/retail sales and sale returns
- `/api/customers` — Customer management
- `/api/payments` — Payment recording and balance updates
- `/api/expenses` — Expense tracking
- `/api/returns` — Return workflows and manager approvals
- `/api/reports` — Sales, inventory, purchasing, and P&L reports

## Standard Response Envelope

```json
{
  "success": true,
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

> *Request/response schemas, status codes, and role access matrices will be documented as each endpoint is implemented.*
