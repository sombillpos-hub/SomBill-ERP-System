# Shoes Business Management System

A modern, scalable, full-stack **Shoes Business Management System** built to digitize and centralize wholesale and retail shoe operations—covering purchasing, variant-level inventory (sizes, colors, SKUs), POS, customers, suppliers, payments, expenses, and financial reporting.

## User Roles (Initial Release)

1. **Manager** — Full access to business analytics, products, inventory, purchasing, wholesale/retail sales, customers, financials, employee accounts, reports, and system settings.
2. **Cashier** — Focused on daily POS operations, product/barcode search, payments, receipts, personal sales history, customer lookup/registration, and permission-controlled returns.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide React, Framer Motion, Recharts, TanStack Query, TanStack Table, Zustand, React Hook Form, Zod
- **Backend:** Node.js, TypeScript, Vercel Serverless Functions (`api/`), Zod, Supabase JS SDK
- **Database & Auth:** Supabase PostgreSQL (SQL migrations + RLS + functions/triggers) and Supabase Auth (Email/Password + RBAC)
- **Testing:** Vitest, React Testing Library, Playwright
- **Deployment:** GitHub, Vercel (Frontend + Serverless API + Custom Domain), Supabase Cloud

## Project Structure

- `src/` — Feature-based React frontend (`authentication`, `manager`, `cashier`, reusable UI, hooks, services, stores)
- `shared/` — Shared TypeScript types, Zod schemas, role/permission constants, and pure utilities
- `api/` — Vercel Serverless Functions grouped by business module, with shared helpers in `api/_lib/` and business services in `api/_services/`
- `supabase/` — Supabase configuration, versioned SQL migrations, and seed scripts
- `tests/` — Unit, integration, and end-to-end test suites
- `docs/` — Architecture, database, API, security, deployment, and development documentation

## Documentation

- [Project Overview](./docs/PROJECT_OVERVIEW.md)
- [System Architecture](./docs/SYSTEM_ARCHITECTURE.md)
- [Folder Structure](./docs/FOLDER_STRUCTURE.md)
- [Database Design](./docs/DATABASE_DESIGN.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Authentication & Security](./docs/AUTHENTICATION_AND_SECURITY.md)
- [Deployment Guide](./docs/DEPLOYMENT_GUIDE.md)
- [Development Guidelines](./docs/DEVELOPMENT_GUIDELINES.md)

## Getting Started

> **Status:** Project foundation and folder structure initialized. Feature modules will be implemented step-by-step.

1. Copy `.env.example` to `.env.local` and fill in your Supabase credentials.
2. Install dependencies with `npm install`.
3. Run the development server with `npm run dev` (or `vercel dev` to run frontend + serverless API together).
