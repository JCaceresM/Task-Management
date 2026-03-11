# Shared Package (`packages/shared`)

## 1) What this service is
Shared TypeScript package with reusable Zod schemas and types consumed by `api` and `web`.

## 2) Prerequisites
- Node.js 18+
- pnpm 10+

Install dependencies once from repo root:

```bash
pnpm install
```

## 3) Environment variables
No environment variables are required for this package.

## 4) Run commands
From repo root:

```bash
pnpm --filter @tasks/shared build
pnpm --filter @tasks/shared test
pnpm --filter @tasks/shared lint
```

From package directory:

```bash
cd packages/shared
pnpm build
pnpm test
pnpm lint
```

## 5) Useful URLs/output
- No standalone server or runtime URL.
- Build output: `packages/shared/dist`
- `api` and `web` import this package through the workspace dependency `@tasks/shared`.


