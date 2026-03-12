# 07 - End-to-End Flows and Cache Invalidation

## Purpose
Document cross-layer workflows from Web UI to API persistence, including where cache/path invalidation is triggered.

## Current State
- Web reads and writes data through `src/lib/api/*` wrappers backed by `FetchClient`.
- API calls for mutating methods automatically attach `Idempotency-Key` when absent.
- Task mutations are executed through Server Actions:
  - `createTaskAction`
  - `updateTaskAction`
  - `deleteTaskAction`
- Server Actions trigger `revalidatePath` to refresh list/dashboard/detail views after writes.
- Auth mutation actions (`loginAction`, `registerAction`, `logoutAction`) also trigger revalidation and cookie updates.

## Key Flows
1. Login -> session -> dashboard:
   - User submits login form.
   - `loginAction` calls API login and sets cookie.
   - Client navigates to `/dashboard`.
   - Dashboard server page fetches task statistics with auth.
2. Create task:
   - Task form validates client-side with shared schema.
   - `createTaskAction` calls API create.
   - `revalidatePath('/tasks')` and `revalidatePath('/dashboard')`.
   - Client navigates to `/tasks/<id>`.
3. Update task:
   - Edit page fetches current task; 404 maps to `notFound()`.
   - `updateTaskAction` updates via API.
   - Revalidates list, dashboard, and detail path.
4. Delete task:
   - Confirm dialog calls `deleteTaskAction`.
   - Action deletes via API and revalidates list/dashboard.
   - Optional client redirect to list page.

## Constraints
- Current invalidation strategy is path-based, not tag-based.
- Task and dashboard pages are marked dynamic (`force-dynamic`) and depend on server-time fetch results.
- Error translation in actions is simplified to generic messages for most task failures.
- Detail/edit pages explicitly interpret API 404 as `notFound()`.

## Source Anchors
- `apps/web/src/lib/api/index.ts`
- `apps/web/src/lib/api/tasks.ts`
- `apps/web/src/lib/api/auth.ts`
- `apps/web/src/app/[locale]/tasks/actions.ts`
- `apps/web/src/app/[locale]/(auth)/actions.ts`
- `apps/web/src/components/tasks/task-form.tsx`
- `apps/web/src/components/tasks/delete-task-confirm-button.tsx`
- `apps/web/src/app/[locale]/tasks/page.tsx`
- `apps/web/src/app/[locale]/tasks/[id]/page.tsx`
- `apps/web/src/app/[locale]/tasks/[id]/edit/page.tsx`
- `apps/web/src/app/[locale]/[dashboard]/page.tsx`
