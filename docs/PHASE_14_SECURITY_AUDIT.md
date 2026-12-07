# Phase 14 — Security and Architecture Audit

## 1. Existing Identity and Ownership Model

- Phases 5–13 identify learners using an anonymous `codeorbit_owner_token` cookie (or `x-owner-token` header) resolved in `apps/web/src/lib/playground/ownerCookie.ts`.
- Tokens are hashed with SHA-256 (`hashPracticeOwner`) before storage in SQLite tables (`pro_progress.db`, `practice.db`, `phase12.db`, `phase13.db`).

## 2. Existing Authorization Mechanisms

- **PRO Entitlements (`apps/web/src/lib/pro/entitlements.ts`):** Evaluates `FREE` vs `PRO_PREVIEW` vs `PRO_DEMO_ACCESS` (`CODEORBIT_PRO_DEMO_MODE === 'true'`, strictly disabled when `NODE_ENV === 'production'`).
- **AI Guard (`apps/web/src/lib/ai/guard.ts`):** Enforces per-owner daily usage limits (`ai_usage_events`) before calling any AI provider.
- **Resource Ownership:** Owner-scoped routes check `owner_token_hash` or `owner_token` against the caller's cookie.

## 3. Existing Database Structure

- Uses Node.js 22 built-in `node:sqlite` (`DatabaseSync`) with per-domain SQLite files under `apps/web/data/` (and `.tmp/` during Vitest runs).

## 4. Existing Anonymous-User Limitations

- Anonymous cookies are browser/session-local and do not prove verified identity.
- `resolveOwnerToken()` accepts an `x-owner-token` header, which is acceptable for anonymous sandbox state but **unacceptable** as an authentication boundary for multi-user organizations, classrooms, grading, or institutional analytics.

## 5. Existing API Security Risks

- Public/anonymous endpoints cannot distinguish educators, students, and organization administrators.
- Anonymous cookies must **never** be automatically promoted into authenticated institutional accounts.

## 6. Recommended Authentication Architecture

- **Password Hashing:** Node.js 22 built-in `crypto.scrypt` with per-user 16-byte random salt (`scrypt` N=16384, r=8, p=1) and constant-time `crypto.timingSafeEqual`.
- **Sessions:** Opaque 256-bit random session tokens (`crypto.randomBytes(32).toString('base64url')`) stored as SHA-256 hashes in `auth_sessions` with `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production.
- **Security Controls:** Single-use hashed password-reset tokens with expiration, login/registration rate limiting, generic login error messages, `SUPER_ADMIN` blocked from public registration/invitations, and no secrets in logs or frontend bundles.

## 7. Tenant-Isolation Design

- Every institutional table (`organization_memberships`, `invitations`, `classrooms`, `classroom_memberships`, `assignments`, `assignment_submissions`, `audit_logs`) is scoped by `organization_id`.
- Every protected endpoint derives `user` strictly from `requireAuthenticatedUser()` (server session cookie), validates `organization_id` membership via `requireOrganizationMembership()`, checks centralized RBAC permissions via `requirePermission()`, and verifies classroom/submission ownership in SQL queries.

## 8. Migration and Backward-Compatibility Strategy

- Phase 14 introduces `phase14.db` with a `schema_migrations` version table, foreign keys (`PRAGMA foreign_keys = ON`), composite indexes, and transactional multi-record writes.
- Existing anonymous Phase 1–13 workflows remain completely intact and isolated from institutional accounts.

## 9. Known Limitations Requiring Future Production Infrastructure

- Local SQLite (`node:sqlite`) is suitable for single-node/development deployments, not horizontally scaled multi-instance serverless production (which requires PostgreSQL or managed SQLite/Turso).
- Without an external SMTP/email provider configured, email verification and password-reset flows operate via documented development-only boundaries without claiming external email delivery.
