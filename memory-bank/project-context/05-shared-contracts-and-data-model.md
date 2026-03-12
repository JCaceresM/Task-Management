# 05 - Shared Contracts and Data Model

## Purpose
Describe the cross-application contract layer and how it maps to persisted data.

## Current State
- `@tasks/shared` exports Zod schemas + inferred TypeScript types for:
  - Tasks (`CreateTaskSchema`, `UpdateTaskSchema`, `TaskFilterSchema`, `TaskSchema`)
  - Auth (`LoginSchema`, `RegisterSchema`, `AuthResponseSchema`)
  - User (`UserSchema`, `CreateUserSchema`)
- API consumes shared schemas for request validation.
- Web consumes shared schemas/types for form validation and API typing.
- Prisma data model includes:
  - `Task`
  - `User`
  - `IdempotencyKey`
- Task persistence fields align closely with shared schemas, with timestamp/date values represented as `DateTime` in DB and serialized to ISO strings over HTTP.

## Key Flows
1. Contract definition flow:
   - Add/adjust schema in `packages/shared`.
   - Export from `packages/shared/src/index.ts`.
   - API/Web import new contract from `@tasks/shared`.
2. Validation flow:
   - Web forms validate with `zodResolver(schema)`.
   - API controllers validate with `ZodValidationPipe(schema)`.
3. Persistence mapping flow:
   - Repository receives validated input type.
   - Prisma model persists the entity.
   - JSON response returns serialized values.

## Constraints
- Shared package is the intended single source of truth for request payload shape and enum values.
- Task sort fields are contract-limited and must remain synchronized with repository implementation.
- Prisma schema currently uses scalar string fields for `Task.status` and `Task.priority`.


## Source Anchors
- `packages/shared/src/schemas/task.schema.ts`
- `packages/shared/src/schemas/auth.schema.ts`
- `packages/shared/src/schemas/user.schema.ts`
- `packages/shared/src/index.ts`
- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20260307192252_init/migration.sql`
- `apps/api/src/task/repositories/task.repository.interface.ts`
- `apps/api/src/task/repositories/task.repository.ts`
- `apps/web/src/components/tasks/task-form.tsx`
- `apps/web/src/lib/api/tasks.ts`
