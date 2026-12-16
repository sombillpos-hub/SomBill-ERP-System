# System Architecture

## Architectural Style

This repository uses a **single-repo (monorepo-style) architecture** separating:

- **Frontend (`src/`):** React + TypeScript + Vite SPA organized by feature (`authentication`, `manager`, `cashier`).
- **Backend (`api/`):** Vercel Serverless Functions (REST API) using Node.js + TypeScript. No standalone Express server is used.
- **Shared Layer (`shared/`):** Single source of truth for shared TypeScript types, Zod validation schemas, role/permission constants, and pure utilities.
- **Database (`supabase/`):** Supabase PostgreSQL with versioned migrations, SQL functions/triggers, and Row Level Security (RLS).

## Request & Data Flow

1. Frontend UI components delegate server state to TanStack Query hooks and `src/services/`.
2. Client-side UI and POS cart state live in lightweight Zustand stores (`src/store/`).
3. Mutations and sensitive queries call `/api/*` Vercel Serverless Functions with the user's Supabase JWT.
4. API route handlers (`api/<module>/*.ts`) validate input via `api/_lib/validation.ts` (Zod), verify auth & RBAC via `api/_lib/auth.ts` and `api/_lib/permissions.ts`, and delegate business logic to `api/_services/`.
5. Database operations execute against Supabase PostgreSQL with RLS policies enforcing tenant/role boundaries at the database layer.

## Deployment Topology

- **GitHub:** Source control and branch management.
- **Vercel:** Hosts static Vite build (`dist/`) and Serverless Functions (`api/`), plus custom domain routing via `vercel.json`.
- **Supabase Cloud:** Hosts PostgreSQL, Auth, RLS, migrations, and backups.

> *Architecture diagrams and module interaction details will be expanded during implementation.*
