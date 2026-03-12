# 06 - Auth, Security, and Session Flow

## Purpose
Provide an explicit security boundary map: authentication, session handling, transport controls, and related operational risks.

## Current State
- Authentication:
  - Register/Login endpoints in API issue JWT access tokens.
  - Password hashing/comparison uses `bcrypt`.
  - JWT strategy extracts bearer token from `Authorization` header and validates `sub`.
- Session strategy in Web:
  - Server Action sets JWT into HTTP-only cookie `session_token`.
  - Session lookup calls `/user/whoami` using that token.
  - Protected routes redirect to login when session is missing/invalid.
- API security controls:
  - Helmet middleware.
  - CORS restricted to `FRONTEND_URL`, credentials enabled.
  - Global throttling guard (`limit: 100`, `ttl: 60000` ms).
- Web security headers:
  - CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy configured in `next.config.ts`.

## Key Flows
1. Register flow:
   - `POST /auth/register` validates payload.
   - Service checks email uniqueness, hashes password, creates user.
   - JWT is signed and returned with user projection.
2. Login flow:
   - `POST /auth/login` validates payload.
   - Service verifies credentials and returns token + user projection.
3. Session hydration flow:
   - Web reads `session_token` cookie.
   - Web calls `/user/whoami` with bearer token.
   - Invalid token returns null session and triggers redirect.
4. Protected API flow:
   - `JwtAuthGuard` gates task routes and `/user/whoami`.

## Constraints
- Access token expiration is configured to `60m`.
- Cookie max age is set to 7 days.
- `whoami` is the canonical server-side session validation endpoint.
- Tasks endpoints require authentication, but not per-user ownership checks.



## Source Anchors
- `apps/api/src/auth/controllers/auth.controller.ts`
- `apps/api/src/auth/services/auth.service.ts`
- `apps/api/src/auth/jwt.strategy.ts`
- `apps/api/src/auth/jwt-auth.guard.ts`
- `apps/api/src/user/controllers/user.controller.ts`
- `apps/api/src/user/services/user.service.ts`
- `apps/api/src/main.ts`
- `apps/api/src/app.module.ts`
- `apps/web/src/constants/cookies.ts`
- `apps/web/src/app/[locale]/(auth)/actions.ts`
- `apps/web/src/lib/api/auth.ts`
- `apps/web/next.config.ts`
