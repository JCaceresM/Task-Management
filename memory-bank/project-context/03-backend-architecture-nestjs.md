# 03 - Backend Architecture (NestJS)

## Purpose
Document backend module boundaries, request pipeline, and repository-layer patterns implemented in `apps/api`.

## Current State
- API is modularized by feature:
  - `AuthModule`: login/register + JWT strategy.
  - `UserModule`: current-user endpoint and user repository bindings.
  - `TaskModule`: task controllers/services/repository bindings.
  - `PrismaModule`: Prisma service provider.
- Dependency injection uses symbol tokens for repository interfaces:
  - `USER_REPOSITORY`
  - `TASK_REPOSITORY`
- `AppModule` applies global throttling guard via `APP_GUARD` + `ThrottlerGuard`.
- `main.ts` configures Helmet, CORS (`FRONTEND_URL`), global prefix (`/api`), and Swagger (`/api/docs`).
- Input validation for task/auth endpoints uses `ZodValidationPipe`.

## Key Flows
1. Task request pipeline:
   - `JwtAuthGuard` (class-level in controller) authenticates user.
   - `ZodValidationPipe` validates params/body/query.
   - `TaskService` enforces domain checks (`NotFound`, `BadRequest`).
   - `PrismaTaskRepository` executes Prisma persistence/query.
2. Mutating idempotent pipeline (`POST/PATCH/DELETE` tasks):
   - `IdempotencyInterceptor` checks/locks `Idempotency-Key`.
   - Cached response is returned for previously completed key.
   - In-flight duplicate key returns HTTP 409.
3. Auth pipeline:
   - `AuthService` checks email uniqueness or password match.
   - Password hashing uses `bcrypt`.
   - JWT signed with `{ sub, email }`, 60m expiration.

## Constraints
- Repository pattern is mandatory in current implementation (controllers/services do not call Prisma directly).
- Guard strategy is bearer-token only (`Authorization` header).
- `JwtStrategy.validate` requires `payload.sub` to accept token.
- Task endpoints are protected; auth endpoints are public.

## Source Anchors
- `apps/api/src/app.module.ts`
- `apps/api/src/main.ts`
- `apps/api/src/auth/auth.module.ts`
- `apps/api/src/auth/jwt.strategy.ts`
- `apps/api/src/auth/jwt-auth.guard.ts`
- `apps/api/src/auth/controllers/auth.controller.ts`
- `apps/api/src/auth/services/auth.service.ts`
- `apps/api/src/user/user.module.ts`
- `apps/api/src/user/controllers/user.controller.ts`
- `apps/api/src/task/task.module.ts`
- `apps/api/src/task/controllers/task.controller.ts`
- `apps/api/src/task/services/task.service.ts`
- `apps/api/src/task/repositories/task.repository.interface.ts`
- `apps/api/src/task/repositories/task.repository.ts`
- `apps/api/src/common/interceptors/idempotency.interceptor.ts`
