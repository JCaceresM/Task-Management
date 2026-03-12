---
trigger: always_on
---

# Project Context Index (Always-On Contract)

This file is the canonical entrypoint for project context. It defines mandatory reading order and links to the detailed, implementation-grounded topic documents.

All referenced documents are based on the current monorepo state and tests. They are not aspirational design docs.

## Mandatory Reading Order
1. [01-system-overview.md](./project-context/01-system-overview.md)
2. [02-business-domain-and-rules.md](./project-context/02-business-domain-and-rules.md)
3. [03-backend-architecture-nestjs.md](./project-context/03-backend-architecture-nestjs.md)
4. [04-frontend-architecture-nextjs.md](./project-context/04-frontend-architecture-nextjs.md)
5. [05-shared-contracts-and-data-model.md](./project-context/05-shared-contracts-and-data-model.md)
6. [06-auth-security-and-session-flow.md](./project-context/06-auth-security-and-session-flow.md)
7. [07-end-to-end-flows-and-cache-invalidation.md](./project-context/07-end-to-end-flows-and-cache-invalidation.md)
8. [08-testing-strategy-and-coverage-map.md](./project-context/08-testing-strategy-and-coverage-map.md)

## Usage Rules
- Treat this index + topic set as the default context for architecture and business behavior.
- Prefer source-anchored facts from topic docs over assumptions.
- When code changes materially alter behavior, update the affected topic doc and this index if reading order changes.

## Scope of This Context Set
- `apps/api` (NestJS + Prisma)
- `apps/web` (Next.js App Router + Server Actions + next-intl)
- `packages/shared` (Zod schemas + shared types)
- Unit/integration/e2e tests currently present in the repository
