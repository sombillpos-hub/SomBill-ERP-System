# Folder Structure

## Top-Level Layout

- `public/` — Static public assets (`logo.svg`, `images/`, `assets/`).
- `src/` — Frontend React application:
  - `app/` — Entry point (`main.tsx`), root component (`App.tsx`), routing (`routes.tsx`), and providers (`providers.tsx`).
  - `components/` — Reusable UI primitives (`ui/` for shadcn/ui), common components, forms, tables, charts, modals, and layouts.
  - `features/` — Feature-based modules split into `website/` (public storefront), `authentication/`, `manager/`, and `cashier/`. Both `manager/` and `cashier/` have their own dedicated `components/`, `layouts/`, `pages/`, `widgets/`, `hooks/`, `navigation/`, and `routes/` folders alongside their domain modules.
  - `hooks/` — Shared React hooks (`useAuth`, `usePermissions`, `useDebounce`, `usePagination`).
  - `lib/` — Client infrastructure (`supabase/`, `api-client.ts`, `query-client.ts`, `utils.ts`).
  - `services/` — Typed frontend API clients per business domain.
  - `store/` — Zustand stores (`auth.store.ts`, `cart.store.ts`, `ui.store.ts`).
  - `types/`, `constants/`, `utils/`, `styles/` — Frontend types, constants, helpers, and Tailwind styles.
- `shared/` — Cross-layer types (`database.types.ts`, `common.types.ts`), Zod schemas (`schemas/`), constants (`roles.ts`, `permissions.ts`), and pure utilities (`utils/`).
- `api/` — Vercel Serverless Functions:
  - `_lib/` — Shared backend utilities (excluded from Vercel route generation by `_` prefix).
  - `_services/` — Backend business logic separated from HTTP handlers (including `_services/public/` for website catalog/inquiries).
  - `public/` — Public read-only & rate-limited website endpoints (`catalog`, `products/[id]`, `categories`, `brands`, `store-info`, `inquiries`).
  - `<module>/` — Protected REST endpoints for `auth`, `products`, `categories`, `brands`, `inventory`, `purchases`, `suppliers`, `sales`, `customers`, `payments`, `expenses`, and `reports`.
- `supabase/` — `config.toml`, numbered SQL migrations (`migrations/001..019`), `seed.sql`, and `functions/`.
- `tests/` — `unit/`, `integration/`, and `e2e/` test suites (Vitest, React Testing Library, Playwright).
- `docs/` — Project documentation.

> *Update this document whenever new modules or shared packages are introduced.*
