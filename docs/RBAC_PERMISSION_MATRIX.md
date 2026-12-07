# RBAC Permission Matrix (`apps/web/src/lib/auth/rbac.ts`)

## Platform Roles
- `SUPER_ADMIN`: Platform-level role, never granted via public registration or invitations.
- `USER`: Standard registered user; organization privileges come strictly from `organization_memberships`.

## Organization Roles & Permissions

| Permission | OWNER | ADMIN | EDUCATOR | TEACHING_ASSISTANT | STUDENT |
|---|---|---|---|---|---|
| `organization.read` | Yes | Yes | Yes | Yes | Yes |
| `organization.update` / `settings.manage` | Yes | Yes | No | No | No |
| `organization.delete` | Yes | No | No | No | No |
| `members.read` | Yes | Yes | Yes | No | No |
| `members.invite` / `remove` / `role.update` | Yes | Yes | No | No | No |
| `classrooms.create` / `update` / `members.manage` | Yes | Yes | Yes | No | No |
| `classrooms.read` | Yes | Yes | Yes | Yes | Yes |
| `assignments.create` / `update` / `publish` / `delete` | Yes | Yes | Yes | No | No |
| `assignments.grade` / `submissions.grade` | Yes | Yes | Yes | Yes | No |
| `submissions.read.class` / `analytics.read.class` | Yes | Yes | Yes | Yes | No |
| `submissions.create` / `read.own` / `analytics.read.own` | Yes | Yes | Yes | Yes | Yes |
| `analytics.read.organization` / `audit.read` | Yes | Yes | No | No | No |
| `analytics.export` | Yes | Yes | Yes | No | No |
