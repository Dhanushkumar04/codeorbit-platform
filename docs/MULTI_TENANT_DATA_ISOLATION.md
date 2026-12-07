# Multi-Tenant Data Isolation (`apps/web/src/lib/phase14/db.ts`)

## Versioned Schema Migrations

- `phase14.db` tracks applied migrations in `schema_migrations` inside explicit `BEGIN` / `COMMIT` transactions with `PRAGMA foreign_keys = ON`.
- Core tables (`organizations`, `organization_memberships`, `invitations`, `classrooms`, `classroom_memberships`, `assignments`, `assignment_submissions`, `audit_logs`) include `organization_id` foreign keys and composite indexes.

## Server Enforcement

- Every institutional handler calls `requireAuthenticatedUser(req)`, then `requireOrganizationMembership` / `requirePermission` / `requireClassroomAccess` / `requireSubmissionAccess`.
- Cross-tenant resource access (e.g. Org A accessing Org B classrooms, rosters, assignments, submissions, analytics, exports, or audit logs) is rejected with HTTP `403`.
- Removing a member from an organization also marks their `classroom_memberships` as `REMOVED` inside a transaction.
