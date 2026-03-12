---
description: NestJS Backend Development Directives
---
# 03 - NestJS Backend Rules

## Core Technologies
- Application: `apps/api`
- Framework: NestJS (TypeScript)
- Paradigm: Object-Oriented, Dependency Injection

## Agent Directives
1. **Architecture & Modules**:
   - Strictly adhere to NestJS modular architecture. Group related controllers, services, and repositories into distinct `@Module()` files.
   - Consult `.agents/skills/nestjs-best-practices/SKILL.md` when designing new modules, services, or guards.
2. **Dependency Injection & SOLID Principals**:
   - Follow SOLID principles strictly, especially the Liskov Substitution Principle and Dependency Inversion when dealing with services.
   - Inject dependencies via constructors. Avoid instantiating classes directly (`new Class()`) inside services.
3. **Controllers & Validation**:
   - Keep controllers thin. They should purely handle HTTP request mapping and delegate business logic to services.
   - Use `class-validator` and `class-transformer` DTOs (Data Transfer Objects) for all incoming request bodies and query parameters.
4. **Database & ORM**:
   - Ensure proper schema validation and transaction handling in services. 
   - If modifying database schemas, confirm whether a migration is required and write the migration explicitly.
