# Production PostgreSQL Adapter & Migration Strategy

## Driver Selection (`apps/web/src/lib/db/postgresAdapter.ts`)
- `DB_DRIVER=sqlite` (default): Uses Node.js 22 `node:sqlite` (`phase14.db`) for local development and single-node deployments.
- `DB_DRIVER=postgres`: Validates `DATABASE_URL` (`postgres://` or `postgresql://`) for multi-instance production deployments.

## Migration Strategy from SQLite (`phase14.db`) to PostgreSQL
1. Provision PostgreSQL 16+ and set `DB_DRIVER=postgres` and `DATABASE_URL`.
2. Apply the `phase14.db` `MIGRATIONS` DDL (`auth_users`, `auth_sessions`, `auth_password_resets`, `auth_rate_limits`, `organizations`, `organization_memberships`, `invitations`, `classrooms`, `classroom_memberships`, `assignments`, `assignment_submissions`, `audit_logs`, `schema_migrations`) using `TIMESTAMPTZ` for ISO timestamps and `BOOLEAN` for flag columns.
3. Export existing SQLite rows in dependency order (`auth_users` -> `organizations` -> `organization_memberships` -> `classrooms` -> `assignments` -> `assignment_submissions` -> `audit_logs`) inside a PostgreSQL transaction.
4. Verify row counts and foreign-key integrity before switching traffic.
