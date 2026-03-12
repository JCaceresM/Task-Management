# AI Agent Collaboration Approach

## 🤖 Overview
This project embraces an **Agent-Driven Development Workflow**. We collaborate with Large Language Model (LLM) agents (such as GitHub Copilot, Cursor, Roo, Cline, or Antigravity) to accelerate development, refactoring, and testing.

To ensure agents make safe, consistent, and architecturally sound decisions, we employ structured context management and strict prompting conventions.

---

## 🧠 Context Management: The Memory Bank
AI agents perform best when provided with high-signal, localized context. Rather than relying entirely on the agent's pre-training or attempting to stuff the entire monorepo into the context window, we maintain a **Memory Bank** (`/memory-bank`).

### How it Works
1. **The Index**: `memory-bank/project-context.md` is the canonical entrypoint. It defines the reading order and the boundaries of the system.
2. **Topic Documents**: Specific domains (e.g., `03-backend-architecture-nestjs.md`, `05-shared-contracts-and-data-model.md`) contain grounded, factual rules about how the current project is built.
3. **Agent Briefing**: When starting a complex task, agents are instructed to read the memory bank index to understand the project's invariants.

---

## 🛠 Required AI Agent Rules
Any AI agent collaborating on this codebase MUST abide by the following systemic constraints:

- **Single Source of Truth**: All validation constraints and types MUST be sourced from `@tasks/shared` (Zod). Do not invent local types for API DTOs or Web forms.
- **Strict Boundaries**: The frontend (`apps/web`) NEVER accesses the database directly. All persistence must be routed through the NestJS REST API (`apps/api`).
- **Test-Driven Operations**: When implementing new logic or fixing bugs, the agent must ensure existing tests pass (`pnpm test`), and ideally write failing tests first.
- **Monorepo Awareness**: Agents must use Turborepo scripts (`pnpm run build`, `pnpm run test:e2e`) from the root or filter target (`--filter api`) to validate cross-package dependencies.

---

## 💬 Prompting Strategies

When prompting an AI agent in this ecosystem, explicitly mention the domain and bounded context. 


### Prompt (Context-aware, sets boundaries)
> *"We need to change the task assignment logic to support multiple users. Please review `packages/shared/src/schemas/task.schema.ts` and `apps/api/prisma/schema.prisma` first. Update the schema and repository layer to support an array of assignees. Ensure the API E2E tests still pass before touching the frontend."*

---

## 🧰 Tools & Agentic Capabilities Used
Our collaboration relies on agents utilizing specific tools within our environment:

1. **Terminal Command Execution**: 
   - Agents should proactively run `pnpm run test`, `pnpm exec prisma db push`, or `turbo run lint` to verify their own code changes.
2. **File System Navigation**: 
   - Agents must use semantic search and `grep` mechanisms to find usages of shared schemas across `/apps/web` and `/apps/api` when refactoring.
3. **Custom "Skills"**:
   - The workspace includes `.agents/skills` (e.g., for `tailwind-v4-shadcn` or testing patterns). Agents should inherently read `SKILL.md` documents when touching related code.
4. **Automated Revalidation**:
   - Because the frontend uses Next.js Server Actions with optimistic UI, agents must remember to use `revalidatePath()` after executing mutations.
