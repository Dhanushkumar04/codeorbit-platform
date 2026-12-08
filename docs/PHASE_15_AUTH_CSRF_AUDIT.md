# Phase 15 — Authentication & CSRF Security Audit

## 1. Session & Cookie Posture
- `codeorbit_session` is `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in `NODE_ENV=production`.
- `SameSite=Lax` blocks cross-site `POST`/`PATCH`/`DELETE` form submissions in modern browsers, but defense-in-depth requires explicit server-side `Origin` / `Referer` verification on state-changing routes.

## 2. CSRF & Origin Protection
- **Checkpoint Decision:** Implement `verifySameOriginRequest(req)` in `apps/web/src/lib/security/csrf.ts` for all mutating authenticated/admin endpoints (`POST`, `PATCH`, `PUT`, `DELETE`).
- When `Origin` (or `Referer`) is present, it must match `req.nextUrl.origin` (or configured `APP_BASE_URL`); requests with mismatched cross-site `Origin` headers are rejected with `403 CSRF_ORIGIN_MISMATCH`.

## 3. Super-Admin Authorization Model
- **Single Identity Model:** The `/admin` console and `/api/admin/*` routes must reuse `requireAuthenticatedUser(req)` + `user.platformRole === 'SUPER_ADMIN'` (`requireSuperAdmin(req)`), never a separate admin login or password.
- All privileged operations (user account status changes, organization suspension/activation, audit log inspection) must be recorded in `audit_logs`.

## 4. Logging, Monitoring & Secrets
- Structured JSON logger (`apps/web/src/lib/security/logger.ts`) must redact sensitive keys (`password`, `token`, `apiKey`, `secret`, `authorization`, `cookie`).
- `/api/health` must report service status without exposing internal stack traces, DB paths, or environment secrets.
