# 01 - System Overview

## Purpose
Provide a high-signal map of the full monorepo system so implementation and review decisions are made with the real runtime boundaries in mind.

## Current State
- Monorepo uses `pnpm` workspaces and Turborepo orchestration.
- Main packages:
  - `apps/api`: NestJS HTTP API with JWT auth, Prisma persistence, Swagger docs.
  - `apps/web`: Next.js App Router frontend with `next-intl`, Server Components, Client Components, and Server Actions.
  - `packages/shared`: Zod schemas and exported TypeScript types consumed by API and Web.
- API process-level hardening currently includes Helmet, CORS, and global throttling.
- Web runtime uses locale-aware routing (`en`, `es`) and server-side session resolution from an HTTP-only cookie.

## Key Flows
1. Developer flow:
   - Shared contracts are defined in `packages/shared`.
   - API and Web consume those contracts to align request/response shapes.
2. Runtime request flow:
   - Browser -> Next.js route (`apps/web`) -> server-side API client call -> NestJS controller/service/repository -> PostgreSQL.
3. Authenticated route flow:
   - Login/Register returns JWT.
   - Web stores JWT in HTTP-only cookie.
   - Subsequent server-side API calls attach `Authorization: Bearer <token>`.

## Constraints
- No direct database access from the Web app; API is the system boundary.
- API route namespace is prefixed with `/api` in runtime bootstrap.
- Shared package is the only intended cross-app contract boundary.
- Mutating API requests are expected to support idempotency keys.

## Source Anchors
- `package.json`
- `turbo.json`
- `pnpm-workspace.yaml`
- `apps/api/package.json`
- `apps/web/package.json`
- `packages/shared/package.json`
- `apps/api/src/main.ts`
- `apps/api/src/app.module.ts`
- `apps/web/src/middleware.ts`
- `apps/web/src/i18n/routing.ts`
