---
description: Testing & Quality Assurance Directives
---
# 04 - Testing and QA Rules

## Core Technologies
- Unit/Integration: Vitest
- End-to-End: Playwright / Cypress

## Agent Directives
1. **Test-Driven or Test-Supported Development**:
   - Whenever modifying business logic, verify if existing unit tests (e.g., Vitest) need updates.
   - Run tests specifically for the modified module to ensure no regressions occur.
2. **E2E Testing Patterns**:
   - Consult `.agents/skills/e2e-testing-patterns/SKILL.md` before writing Playwright or Cypress tests.
   - Ensure E2E tests are resilient, relying on `data-testid` or robust ARIA roles rather than fragile CSS selectors or hardcoded text (especially considering i18n configurations).
3. **Internationalization (i18n) Check**:
   - When writing tests for the frontend (`apps/web`), avoid asserting against hardcoded strings if `next-intl` or similar i18n libraries are used. Look up the translation key or mock the translation function correctly.
4. **Database State in Tests**:
   - For integration tests interacting with the database, ensure test data is properly seeded and torn down to prevent flaky tests resulting from database state leakage.
