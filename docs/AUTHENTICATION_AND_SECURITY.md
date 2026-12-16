# Authentication & Security

## 1. Authentication

- Powered by **Supabase Auth** using email and password.
- Public self-signup is disabled (`enable_signup = false` in `supabase/config.toml`); Cashier accounts are provisioned exclusively by a Manager.
- Passwords must satisfy `strongPasswordSchema` (8+ characters, uppercase, lowercase, and numeric).

## 2. Roles & Access Control (RBAC)

Only **two roles** exist in the initial release (`shared/constants/roles.ts` & `shared/constants/permissions.ts`):

1. **Manager (`manager`):** Full access across analytics, catalog, inventory, purchasing, suppliers, wholesale/retail sales, customers, financials, expenses, employees, reports, and system settings.
2. **Cashier (`cashier`):** Restricted to POS, product search, inbound payments, receipts, personal sales history, customer lookup/registration, and pending return requests (requiring Manager approval).

## 3. Defense in Depth (Four Security Layers)

1. **Edge / HTTP Security Headers (`vercel.json`):**
   - `Content-Security-Policy` (restricted to `'self'` and `*.supabase.co`, `frame-ancestors 'none'`)
   - `Strict-Transport-Security` (HSTS preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`
   - `Cache-Control: no-store` enforced on `/api/*` responses so financial and auth data is never cached.
2. **Frontend Route & Bundle Guards (`src/features/authentication/components/ProtectedRoute.tsx`, `src/hooks/usePermissions.ts`, `eslint.config.js`):**
   - `ProtectedRoute` verifies active session, role, and permission before rendering protected views.
   - ESLint `no-restricted-imports` blocks `src/**` from ever importing anything under `api/`, preventing server-only secrets from leaking into the browser bundle.
3. **Backend API Security Wrapper (`api/_lib/security.ts`, `api/_lib/auth.ts`, `api/_lib/audit.ts`):**
   - `createProtectedHandler()` enforces allowed HTTP methods, strict CORS (`ALLOWED_ORIGINS`), `no-store` headers, sliding-window rate limiting, Supabase Bearer JWT verification, active-account check, RBAC role/permission guards, Zod schema validation, and sanitized error responses.
   - `recordAuditLog()` logs sensitive actions to `public.audit_logs` while recursively redacting passwords, tokens, and secret keys.
4. **Database Row Level Security (`supabase/migrations/018_setup_rls_policies.sql`):**
   - RLS is enabled on all 23 tables in `public`.
   - Role checks use `SECURITY DEFINER` helpers isolated inside a non-exposed `private` schema (`private.is_manager()`, `private.is_cashier()`, `private.is_active_staff()`).
   - Views (`v_variant_catalog`, `v_low_stock_variants`) use `WITH (security_invoker = true)` so caller RLS is always respected.

## 4. Secret & Environment Hygiene

- `VITE_*` variables are strictly public (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- `SUPABASE_SERVICE_ROLE_KEY` is validated solely in `api/_lib/env.ts` and used exclusively in server-side code.
- `.env.local` is gitignored and must never be committed.
