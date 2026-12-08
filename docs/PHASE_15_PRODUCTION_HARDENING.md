# Phase 15 — Production Hardening, Super-Admin & Deployment Readiness

## Implemented Workstreams

1. **Auth & CSRF Audit ([PHASE_15_AUTH_CSRF_AUDIT.md](./PHASE_15_AUTH_CSRF_AUDIT.md)):**
   - `verifySameOriginRequest()` (`apps/web/src/lib/security/csrf.ts`) validates `Origin`/`Referer` against `req.nextUrl.origin` and `APP_BASE_URL` on mutating requests.
2. **PostgreSQL Adapter & Migration ([PRODUCTION_POSTGRES_MIGRATION.md](./PRODUCTION_POSTGRES_MIGRATION.md)):**
   - `getDatabaseDriverStatus()` (`apps/web/src/lib/db/postgresAdapter.ts`) validates `DB_DRIVER` (`sqlite` | `postgres`) and `DATABASE_URL`.
3. **Email Delivery Adapter (`apps/web/src/lib/security/emailService.ts`):**
   - Supports Resend (`EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`) and reports `EMAIL_NOT_CONFIGURED` honestly when unconfigured.
4. **Super-Admin Platform Console (`/admin`, `/api/admin/*`):**
   - Built strictly on `requireAuthenticatedUser()` + `platformRole === 'SUPER_ADMIN'` (`requireSuperAdmin()`).
   - Audited user status toggling, organization status toggling, and platform overview/audit log inspection.
5. **Centralized Logging & Health (`/api/health`, `apps/web/src/lib/security/logger.ts`):**
   - Structured JSON logging with automatic redaction of `password`, `token`, `apiKey`, `secret`, `authorization`, and `cookie`.
   - `/api/health` reports database, AI provider, and email delivery status.

## Backup & Recovery

- **SQLite (`apps/web/data/*.db`):** Perform online backups using SQLite `.backup` or `VACUUM INTO` during maintenance windows; store encrypted off-host snapshots.
- **PostgreSQL:** Use `pg_dump --format=custom` with point-in-time recovery (WAL archiving) and automated restore drills.

## Verification Results (Post-Final Edit)

- `npm run typecheck`: Passed (`0` errors)
- `npm run lint`: Passed (`0` warnings/errors)
- `npm test`: **24 files passed, 109 tests passed** (Vitest)
- `npm run build`: Passed (`next build`)
- Browser E2E (`http://localhost:3000`): `/api/health` (`200 OK`), `/admin` (`Access Denied` / `401` unauthenticated), and all 12 Phase 1–14 regression routes (`200 OK`, `0` console errors).
