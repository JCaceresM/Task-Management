# Enterprise Task Management System

An enterprise-grade task management system built with robust, scalable, and maintainable software design principles. This project prioritizes code quality, best practices, and clean architecture using a modern Monorepo approach.

## 🌟 Features

- **Robust Task Management:** Create, read, update, and delete (CRUD) tasks.
- **Advanced Filtering & Sorting:**
  - Filter by `status` (pending, in-progress, completed), `priority` (low, medium, high), and `assignee`.
  - Sort by `dueDate`, `priority`, and `createdAt`.
- **Statistics Dashboard:** Group and count tasks by status and priority.
- **Optimistic UI:** Instant state changes on the front end utilizing Next.js Server Actions.
- **Single Source of Truth:** Shared Zod schemas and TypeScript types across the stack.

## 🏗 Tech Stack

This project is structured as a Monorepo using **Turborepo** and **pnpm workspaces**.

### Backend (`apps/api`)
- **Framework:** NestJS
- **Database:** PostgreSQL
- **ORM:** Prisma (Abstracted strictly behind the Repository Pattern)
- **Documentation:** OpenAPI / Swagger (Auto-generated from routes and Zod schemas)

### Frontend (`apps/web`)
- **Framework:** Next.js 16 (App Router)
- **Rendering:** React Server Components (RSC) for read-only queries, Client Components for interactivity.
- **State Management:** Next.js Server Actions for mutations with Optimistic UI updates.
- **Styling & UI:** Tailwind CSS integrated with shadcn/ui.

### Shared (`packages/shared`)
- **Validation:** Zod schemas
- **Typing:** TypeScript interfaces and types shared between frontend and backend.

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [pnpm](https://pnpm.io/) (v10.6+)
- [Docker](https://www.docker.com/) (for running PostgreSQL locally)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd tasks
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

### Running the Application

1. Go to [packages/shared](packages/shared/README.md) and follow the instructions in its README.md file
2. Go to [apps/api](apps/api/README.md) and follow the instructions in its README.md file
3. Go to [apps/web](apps/web/README.md) and follow the instructions in its README.md file

## 📁 Project Structure

```text
tasks/
├── apps/
│   ├── api/          # NestJS backend application
│   └── web/          # Next.js 16 frontend application
├── packages/
│   └── shared/       # Shared Zod schemas, types, and DTOs
├── docker-compose.yml # Database and external services configuration
├── turbo.json        # Turborepo pipeline configuration
├── package.json      # Monorepo scripts and dependencies
└── pnpm-workspace.yaml
```

## 📐 Architecture & Development Guidelines

When contributing to this project, adherence to the following architectural decisions is mandatory. Assume the role of a Senior Software Architect.

1. **Test-Driven Development (TDD):** Every new feature MUST be developed using strict TDD. Write failing unit and/or integration tests (using Jest, Vitest, or React Testing Library) before writing any implementation code.
2. **Monorepo Boundaries:** Always define Zod validation schemas and shared types in `packages/shared` so both apps can consume them as a single source of truth.
3. **Domain Defense:** Never leak database-specific filtering logic into controllers or UI components. All filtering, sorting, and database interactions must be strictly abstracted behind the Repository Pattern and Use Cases/Services layer.
4. **Production Quality First:** Include global error handling, strict payload validation (Zod), and strong typing (TypeScript). The use of `any` is strictly prohibited.



## 📜 Available Scripts

From the root directory, you can run the following Turbo commands:

- `pnpm run dev`: Starts all applications in development mode.
- `pnpm run build`: Builds all applications and packages.
- `pnpm run test`: Runs the test suite across the monorepo.
- `pnpm run lint`: Lints the codebase.
- `pnpm run format`: Formats code using Prettier across apps and packages.

## 📂 Project Deliverables & Documentation

This repository contains all required project deliverables, including architectural records and AI collaboration documentation:

### 📄 Core Documentation
- **Architecture Decisions**: Detailed in [docs/trade-offs.md](docs/trade-offs.md)
- **How to Run**: Refer to the [🚀 Getting Started](#-getting-started) section.
- **AI Agent Collaboration Approach**: Comprehensive guide in [docs/ai-collaboration-approach.md](docs/ai-collaboration-approach.md).
- **Trade-offs and Rationale**: Cataloged in [docs/trade-offs.md](docs/trade-offs.md).

### 🤖 AI Collaboration Artifacts
- **Agent Rules & Context**: Systemic constraints defined in [.agents/rules](.agents/rules).
- **Custom Skills**: Specialized tool/pattern instructions in [.agents/skills](.agents/skills).
- **Sample Prompts**: Found in the [Prompting Strategies](docs/ai-collaboration-approach.md#prompting-strategies) section.
- **TDD & AI Reflection**: Reflection on effectiveness and **lessons learned** in [docs/tdd-reflection.md](docs/tdd-reflection.md).

---