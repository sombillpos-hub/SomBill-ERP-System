# SomBill ERP System

A modern, scalable **Multi-Tenant SaaS ERP System** built for multiple business types (Retail, Wholesale, Supermarkets, Fashion/Shoes, Electronics, Hardware, Pharmacy, and Distribution) — with strict per-company tenant isolation, multi-branch inventory, POS, accounting, HR & payroll, WhatsApp messaging, real-time notifications, and a public SaaS website.

## User Roles & Dedicated Dashboards (6 Roles)

1. **Super Admin (`super_admin`)** — Platform control: organizations/tenants, subscription plans, billing, system-wide analytics, audit logs.
2. **Manager / Owner (`manager`)** — Full company control: branches, staff, catalog, inventory, purchasing, sales, customers, suppliers, accounting, HR/payroll, WhatsApp, reports, settings.
3. **Cashier (`cashier`)** — Fast POS, barcode/QR scanning, held carts, shifts & cash drawer reconciliation, payments, printable receipts, returns.
4. **Accountant (`accountant`)** — Chart of Accounts, Journal Entries, General Ledger, Expenses, Payables/Receivables, P&L, Balance Sheet, Cash Flow.
5. **Inventory Manager (`inventory_manager`)** — Multi-branch stock control, inter-branch stock transfers, purchase orders, goods receiving, suppliers, low/dead-stock alerts, barcode labels.
6. **Sales Person (`sales_person`)** — Wholesale & B2B sales, proforma quotations, CRM/customers, sales targets, commissions, WhatsApp outreach.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix UI), Lucide React, Framer Motion, Lenis, Recharts, TanStack Query & Table, Zustand, React Hook Form + Zod, `jsPDF` + `ExcelJS` + `PapaParse`
- **Backend:** Node.js, TypeScript, Vercel Serverless Functions (`api/`), Zod, Resend (Email/OTP), Meta WhatsApp Cloud API, Supabase JS SDK
- **Database & Auth:** Supabase PostgreSQL (22 SQL migrations + Multi-Tenant RLS + Realtime + Storage buckets) and Supabase Auth
- **DevOps & Testing:** GitHub Actions CI, Supabase Deploy workflow, Dependabot, Docker + Nginx, Vercel, Vitest, Playwright

## Official Repository

`https://github.com/sombillpos-hub/SomBill-ERP-System`
