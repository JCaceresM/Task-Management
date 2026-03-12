# Web Service (`apps/web`)

## 1) What this service is
Next.js frontend for authentication, dashboard, and task workflows.

## 2) Prerequisites
- Node.js 18+
- pnpm 10+
- API service running locally (default: `http://localhost:3001/api`)

Install dependencies once from repo root:

```bash
pnpm install
```

## 3) Environment variables
Create `apps/web/.env` with:

```env
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
```

`NEXT_PUBLIC_API_URL` points to the API base path (including `/api`).

## 4) Run commands
Run from repo root:

```bash
pnpm --filter web dev
```

Run from service directory:

```bash
cd apps/web
pnpm dev
```

## 5) Useful URLs/output
- App URL: `http://localhost:3000`
- Localized routes: `/en/...` and `/es/...`
- Default locale: `en`

## 6) Minimal test/build commands
From repo root:

```bash
pnpm --filter web build
pnpm --filter web test
```

From service directory:

```bash
cd apps/web
pnpm build
pnpm test
```
