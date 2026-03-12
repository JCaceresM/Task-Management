# 08 - Testing Strategy and Coverage Map

## Purpose
Summarize current test architecture, what is validated today, and where coverage is thin or behavior-divergent from production runtime.

## Current State
- Test tooling by package:
  - API: Jest (unit + e2e with Supertest).
  - Web: Vitest + Testing Library.
  - Shared: Vitest for schema-level contracts.
- Root execution uses Turborepo (`pnpm test` -> `turbo run test`).
- API has:
  - Service/repository/controller unit tests.
  - Interceptor unit tests.
  - E2E specs for auth and task workflows.
- Web has:
  - API client tests.
  - Server Action tests.
  - Component/page tests for auth, navigation, tasks, and layout behavior.

## Key Flows
1. Shared contract tests:
   - Validate schema behavior in `packages/shared`.
2. API unit flow:
   - Nest testing module + mocked repositories/services/prisma.
   - Behavioral assertions on exceptions and delegation.
3. API e2e flow:
   - Nest application bootstrapped in tests.
   - Supertest exercises auth/task endpoints against test DB.
4. Web test flow:
   - Vitest mocks `fetch`, cookies, and route/navigation behavior.
   - Assertions validate request construction and UI interaction outcomes.

## Constraints
- E2E tests assume local Postgres availability and use dedicated schema via `test/setup.ts`.
- API e2e tests currently use `createNestApplication()` directly without `main.ts` bootstrap pipeline.
- Many Web tests mock transport/session boundaries rather than running browser-level integration.

## Source Anchors
- `package.json`
- `turbo.json`
- `packages/shared/src/schemas/auth.schema.spec.ts`
- `packages/shared/src/schemas/task.schema.spec.ts`
- `apps/api/package.json`
- `apps/api/src/auth/services/auth.service.spec.ts`
- `apps/api/src/task/services/task.service.spec.ts`
- `apps/api/src/task/repositories/task.repository.spec.ts`
- `apps/api/src/common/interceptors/idempotency.interceptor.spec.ts`
- `apps/api/test/auth.e2e-spec.ts`
- `apps/api/test/task.e2e-spec.ts`
- `apps/api/test/setup.ts`
- `apps/web/vitest.config.ts`
- `apps/web/src/lib/api/__tests__/index.test.ts`
- `apps/web/src/lib/api/__tests__/auth.test.ts`
- `apps/web/src/lib/api/__tests__/tasks.test.ts`
