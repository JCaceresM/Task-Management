# API Service (`apps/api`)

## 1) What this service is
NestJS backend for authentication and task management.

## 2) Prerequisites
- Node.js 18+
- pnpm 10+
- PostgreSQL (local Docker setup is included in repo root)

From repo root, start the database:

```bash
docker compose up -d db
```

Install dependencies once from repo root:

```bash
pnpm install
```

## 3) Environment variables
Create `apps/api/.env` (or copy from `apps/api/.env.example`) with:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5435/tasks"
FRONTEND_URL="http://localhost:3000"
PORT=3001
JWT_SECRET="replace-this-in-non-dev-env"
```

`PORT` defaults to `3001` if not provided.

## 4) Run commands

Apply Prisma migrations (required before first run):

```bash
cd apps/api
pnpm exec prisma migrate dev
```

Run from service directory:

```bash
cd apps/api
pnpm dev
```


## 5) Useful URLs/output
- API base URL: `http://localhost:3001/api`
- Swagger docs: `http://localhost:3001/api/docs`
- All API routes use `/api` global prefix.

## 6) Minimal test/build commands
From repo root:

```bash
pnpm --filter api build
pnpm --filter api test
```

From service directory:

```bash
cd apps/api
pnpm build
pnpm test
```

### E2E Tests

E2E tests require a separate schema (`e2e_test`) inside the database container. Before running them for the first time, you must seed the schema map:

```bash
cd apps/api
DATABASE_URL='postgresql://postgres:password@localhost:5435/tasks?schema=e2e_test' npx prisma db push
pnpm test:e2e
```
