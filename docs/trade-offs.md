# Architectural Trade-offs Made and Why

In building this Enterprise Task Management System, several significant architectural decisions were made to balance developer velocity, maintainability, type safety, and runtime performance. 

This document captures the rationale and resulting trade-offs for the most prominent design choices.

---

## 1. Monorepo (Turborepo) over Independent Repositories
**Decision:** Store the frontend (`apps/web`), backend (`apps/api`), and shared contracts (`packages/shared`) in a single repository managed by pnpm workspaces and Turborepo.

- **Why:** To achieve a single source of truth for our bounded context (Task and Auth domains). A monorepo guarantees that when the API contract (Zod schemas) changes, the frontend build immediately reflects (or fails on) those changes, eliminating runtime drift between client and server.
- **Trade-off:** Higher initial complexity in package management and CI/CD setup. Developers must understand workspace boundaries and filtering commands (e.g., `pnpm --filter web dev`).

## 2. Shared Zod Contracts & REST over GraphQL / gRPC
**Decision:** Use standard REST JSON over HTTP, validated on both ends by identical Zod schemas, rather than adopting a schema-first transport like GraphQL or gRPC.

- **Why:** Keeps the transport layer simple and debuggable via standard browser network tools. NestJS handles REST intuitively, and parsing Zod on the server and client ensures runtime type safety without the heavy setup footprint of Apollo or Protobuf generation.
- **Trade-off:** We lack native graph traversal (over-fetching/under-fetching mitigation) and auto-discovery tooling (though Swagger is used as a proxy). The frontend relies on HTTP path-based conventions instead of a strongly typed API SDK.

## 3. Custom JWT Auth over Third-Party Solutions (Auth.js / Auth0)
**Decision:** Issue custom JWTs from the NestJS backend and store them via server-side cookies in Next.js, bypassing managed identity providers.

- **Why:** Maximum control over the identity lifecycle, database models, and payload projections. The backend remains the sole arbiter of authorization (`JwtAuthGuard` + `whoami` endpoint) independent of any specific frontend framework.
- **Trade-off:** Operational risks around session synchronization. For example, a known gap is the auth/session lifetime mismatch (JWT expires in 60 minutes while the HTTP-only cookie persists for 7 days). This leads to stale-cookie scenarios requiring careful client-side error handling to force a re-login.

## 4. Next.js App Router & Server Actions over Client-Side React Query
**Decision:** Handle mutations using Next.js Server Actions and rely heavily on React Server Components (RSC) to fetch and render initial states.

- **Why:** Eliminates the need to send large Javascript bundles for data fetching libraries to the client. The frontend code acts as a thin presentation layer that natively leverages the server's close proximity to the backend API.
- **Trade-off:** Cache invalidation becomes heavily tied to the Next.js framework cache (`revalidatePath`). Errors from Server Actions can sometimes be generic, making it harder to display rich, actionable validation errors from the backend straight to the user without writing explicit serialization boundaries.

## 5. Strict Repository Pattern in NestJS over Active Record (Direct Prisma calls)
**Decision:** All database interactions from services must pass through an interface-driven repository (`ITaskRepository` -> `PrismaTaskRepository`), rather than calling Prisma directly from the business logic.

- **Why:** Strong separation of concerns. This allows us to easily mock the database in unit tests (e.g., `task.service.spec.ts`) and forces developers to define the exact shape of entity inputs and outputs independently of the ORM implementation.
- **Trade-off:** Higher boilerplate. adding a simple CRUD endpoint requires modifying an interface, writing a repository implementation, injecting it into a service, and then piping the controller to that service.

## 6. String Fields for DB Enums over Native Postgres Enums
**Decision:** Enums like `status` and `priority` are shaped strictly in TypeScript/Zod but stored as plain `String` types in the Postgres Prisma schema.

- **Why:** Simplifies database migrations. Altering native enums in Postgres often requires complex multi-step migrations, whereas string fields allow the application code (Zod) to seamlessly control the subset of valid states without touching the database schema.
- **Trade-off:** The database cannot natively reject an invalid string (e.g., "super-high-priority") if a rogue process writes directly to it bypassing the API layer validation.
