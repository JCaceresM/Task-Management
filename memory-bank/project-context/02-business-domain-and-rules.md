# 02 - Business Domain and Rules

## Purpose
Define the implemented business behavior for task management and identity so feature work stays consistent with current contracts.

## Current State
- Core business entity is `Task`.
- Task input constraints are enforced via Zod in `@tasks/shared`:
  - `title`: required, 3-100 chars.
  - `description`: optional, max 500 chars.
  - `status`: `pending | in-progress | completed` (default `pending`).
  - `priority`: `low | medium | high` (default `medium`).
  - `dueDate`: optional ISO datetime string.
  - `assignee`: optional string.
- Supported task operations:
  - CRUD.
  - List with filter (`status`, `priority`, `assignee`) and sort (`dueDate`, `priority`, `createdAt`, order `asc|desc`).
  - Aggregate statistics grouped by status and priority.
- Identity/auth domain currently contains:
  - Registration with unique email constraint.
  - Login with password verification.
  - Current-user (`whoami`) resolution via JWT payload.

## Key Flows
1. Task creation:
   - Input validated in controller pipe and again in service.
   - Repository persists record with defaults.
2. Task query:
   - Query params validated against filter schema.
   - Repository translates validated filters into Prisma `where`/`orderBy`.
3. Task statistics:
   - Repository executes two `groupBy` operations (status, priority).
4. Auth flow:
   - Register/Login returns `access_token` + safe user object.
   - `whoami` returns safe user projection without password.

## Constraints
- Business enums are source-of-truth in shared schemas; API and Web consume the same enum sets.
- Sorting is explicitly limited to `dueDate`, `priority`, `createdAt`.
- Statistics output shape is fixed as:
  - `byStatus: Record<string, number>`
  - `byPriority: Record<string, number>`

## Source Anchors
- `packages/shared/src/schemas/task.schema.ts`
- `packages/shared/src/schemas/auth.schema.ts`
- `apps/api/src/task/controllers/task.controller.ts`
- `apps/api/src/task/services/task.service.ts`
- `apps/api/src/task/repositories/task.repository.ts`
- `apps/api/src/auth/services/auth.service.ts`
- `apps/api/src/user/services/user.service.ts`
- `apps/api/prisma/schema.prisma`
