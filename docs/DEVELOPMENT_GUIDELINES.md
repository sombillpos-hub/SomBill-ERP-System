# Development Guidelines

## Core Principles

1. **TypeScript Everywhere:** Maintain strict TypeScript (`strict: true`) across `src/`, `shared/`, and `api/`.
2. **Feature-Based Frontend:** Keep feature components, hooks, schemas, and types inside their respective `src/features/` directory.
3. **Separation of Concerns:** Keep business logic out of React UI components and out of Vercel API route handlers (place backend business logic in `api/_services/`).
4. **Single Source of Truth:** Put shared types, Zod schemas, and role/permission constants in `shared/` and re-export where needed rather than duplicating.
5. **Security First:** Validate all API inputs with Zod, enforce RBAC on backend and database (RLS), and never expose service-role keys to the frontend.
6. **Avoid Overengineering:** Only add dependencies, abstractions, or tables when directly required by a module.

## Testing Strategy

- **Unit Tests (`tests/unit/`):** Vitest for pure utilities, calculations, schemas, and stores.
- **Integration Tests (`tests/integration/`):** Vitest + React Testing Library for feature flows and API handlers.
- **End-to-End Tests (`tests/e2e/`):** Playwright for critical Manager and Cashier journeys.

## Git & Branching Conventions

- Keep commits small, focused, and descriptive.
- Run `npm run typecheck`, `npm run lint`, and `npm run test` before opening a pull request.

> *Code style examples and PR templates will be added as development progresses.*
