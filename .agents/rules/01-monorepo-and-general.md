---
description: General Agent Workflow & Monorepo Configuration
---
# 01 - Monorepo & General Workflow Rules

## Project Structure
- **Monorepo Manager**: Turborepo (`turbo.json`)
- **Package Manager**: `pnpm` (`pnpm-workspace.yaml`). **NEVER** use `npm`, `yarn`, or `bun`.
- **Primary Directories**:
  - `apps/web`: Next.js frontend application.
  - `apps/api`: NestJS backend application.
  - `packages/shared`: Shared libraries/code between applications.

## Agent Directives
1. **Always Contextualize**: Before making changes, check if the change belongs in `apps/web`, `apps/api`, or `packages/shared`.
2. **Executing Scripts**: Always prefer `turbo run <script>` from the root directory over navigating to individual apps unless specifically debugging one app in isolation. 
   - Example: `pnpm run build` or `npx turbo run build`
   - Example tests: `npx turbo run test`
3. **Adding Dependencies**:
   - To add a dependency to a specific app: `pnpm add <package> --filter <web|api>`
   - To add a dev dependency: `pnpm add -D <package> --filter <web|api>`
   - **Do not** add app-specific dependencies to the root `package.json`.
4. **Agent Skills**: Always consult `.agents/skills/` before generating new architectural patterns or UI components. Look for existing patterns tailored to this project.
5. **Format & Lint**: Ensure `turbo run format` and `turbo run lint` rules are respected when writing code.
