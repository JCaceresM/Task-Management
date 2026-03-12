---
description: Next.js Frontend Development Directives
---
# 02 - Next.js Frontend Rules

## Core Technologies
- Application: `apps/web`
- Framework: Next.js App Router (React 18/19+)
- Styling: Tailwind CSS v4
- UI Library: shadcn/ui

## Agent Directives
1. **App Router Conventions**:
   - Use App Router (`app/` directory). Do not use the legacy `pages/` directory.
   - Default to React Server Components (RSC). Only use `'use client'` when strictly necessary for interactivity (hooks, event listeners, browser APIs).
   - Leverage `loading.tsx`, `error.tsx`, and `layout.tsx` for state management and layouts.
2. **Styling & Theming**:
   - Strictly follow Tailwind CSS v4 patterns. Avoid arbitrary values if a theme token is available.
   - For `shadcn/ui` components, rely on the established standard in the project (usually in `components/ui/`).
   - If dark mode/theming issues arise, consult `.agents/skills/tailwind-v4-shadcn/SKILL.md` before attempting unstructured fixes.
3. **Data Fetching**:
   - Prefer React Server Components for initial data fetching.
   - Use Next.js extended `fetch` for caching and revalidation when calling the NestJS API.
4. **React Doctor Assessment**:
   - After significant component writing or refactoring, refer to `.agents/skills/react-doctor/SKILL.md` to self-diagnose hooks, performance traps, and accessibility issues.
