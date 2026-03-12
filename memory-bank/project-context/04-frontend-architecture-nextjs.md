# 04 - Frontend Architecture (Next.js App Router)

## Purpose
Capture how the Web app is currently structured across server/client boundaries, localization, and mutation handling.

## Current State
- Framework/runtime:
  - Next.js App Router (`next@16.1.6`).
  - React 19.
  - `next-intl` for locale routing and translation loading.
- Route topology:
  - Locale segment under `src/app/[locale]`.
  - Auth pages under `(auth)`.
  - Dashboard and tasks pages with dedicated layouts.
- Rendering split:
  - Server Components for data reads and route gating.
  - Client Components for forms, interaction, and mutation triggers.
- Server Actions are used for auth and task mutations.
- API calls are centralized under `src/lib/api` and use shared types.

## Key Flows
1. Localization flow:
   - Middleware resolves locale (`en`, `es`).
   - `NextIntlClientProvider` injects messages at layout level.
2. Session-gated page flow:
   - Server layouts call `getSession()`.
   - Missing session redirects to `/login`.
3. Task list flow:
   - Search params parsed server-side.
   - Valid filters passed to API layer.
   - Page rendered as dynamic (`force-dynamic`) with current task data.
4. Form mutation flow:
   - Client form validates with Zod resolver.
   - Server Action executes API mutation + `revalidatePath`.
   - Client router navigates/refreshes after success.

## Constraints
- Route navigation should use locale-aware wrappers from `@/i18n/routing` (`Link`, `useRouter`, etc.).
- Session token is stored in HTTP-only cookie and read server-side (`next/headers`).
- API mutation calls rely on generated idempotency key if not explicitly provided.
- Task pages assume API returns timestamps parseable by `Date`.


## Source Anchors
- `apps/web/package.json`
- `apps/web/src/middleware.ts`
- `apps/web/src/i18n/routing.ts`
- `apps/web/src/i18n/request.ts`
- `apps/web/src/app/[locale]/layout.tsx`
- `apps/web/src/app/[locale]/page.tsx`
- `apps/web/src/app/[locale]/[dashboard]/layout.tsx`
- `apps/web/src/app/[locale]/tasks/layout.tsx`
- `apps/web/src/app/[locale]/tasks/page.tsx`
- `apps/web/src/app/[locale]/tasks/[id]/page.tsx`
- `apps/web/src/app/[locale]/tasks/[id]/edit/page.tsx`
- `apps/web/src/app/[locale]/(auth)/actions.ts`
- `apps/web/src/app/[locale]/tasks/actions.ts`
- `apps/web/src/components/auth/login-form.tsx`
- `apps/web/src/components/auth/register-form.tsx`
- `apps/web/src/components/tasks/task-form.tsx`
