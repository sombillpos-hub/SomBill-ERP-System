# Deployment Guide

## Infrastructure Overview

- **Source Control & CI:** GitHub (`main` for production, `develop`/feature branches for staging) with automated CI in `.github/workflows/ci.yml`
- **Frontend & Serverless API Hosting:** Vercel (`vercel.json` + `.vercelignore` + `.nvmrc` pinned to Node 22)
- **Database & Auth:** Supabase Cloud (`supabase/config.toml` + `supabase/migrations/001`–`018`)

## Installed Deployment CLIs & Scripts

Both `vercel` and `supabase` CLIs are installed locally as `devDependencies` (no global setup required):

- `npm run dev:full` — Runs React frontend + `/api/*` Vercel Serverless Functions together locally
- `npm run db:push` — Pushes all SQL migrations (`001`–`018`) to your linked Supabase Cloud project
- `npm run db:types` — Regenerates `shared/types/database.types.ts` from your live Supabase schema
- `npm run deploy:preview` — Deploys a Vercel preview build
- `npm run deploy:prod` — Deploys directly to Vercel production

## Required Environment Variables (Vercel Project Settings)

Configure for both **Preview** and **Production**:

- `VITE_APP_NAME`
- `VITE_API_BASE_URL` (`/api`)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_URL` (Server-only)
- `SUPABASE_ANON_KEY` (Server-only)
- `SUPABASE_SERVICE_ROLE_KEY` (Server-only, encrypted)
- `ALLOWED_ORIGINS` (e.g. `https://yourdomain.com`)

## First-Time Launch Checklist

1. **Supabase Cloud:**
   - Run `npx supabase login` and `npx supabase link --project-ref <your-project-ref>`.
   - Run `npm run db:push` to apply migrations `001`–`018`, then execute `supabase/seed.sql`.
   - Run `npm run db:types` to sync generated TypeScript types.
   - Set Auth Site URL and Redirect URLs to your Vercel domain.
2. **GitHub & Vercel:**
   - Push repository to GitHub (`main` branch).
   - Import the repo in Vercel (or run `npx vercel link`), configure environment variables, and attach your custom domain.
   - GitHub Actions CI (`typecheck`, `lint`, `test`, `build`) automatically validates every push and PR.
