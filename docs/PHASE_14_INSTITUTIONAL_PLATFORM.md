# Phase 14 — Institutional & Educator Platform

## Overview

Phase 14 delivers an authentication-first, role-based, multi-tenant **Institutional & Educator Platform** on branch `feature/institutional-educator-platform`, while preserving all Phase 1–13 individual and anonymous learning features.

## Core Security Principle

1. **Authentication** identifies the user via server-side sessions (`auth_sessions` + `HttpOnly` cookie `codeorbit_session`).
2. **Organization Membership** establishes tenant context (`organization_memberships`).
3. **RBAC** (`apps/web/src/lib/auth/rbac.ts`) enforces granular permissions (`OWNER`, `ADMIN`, `EDUCATOR`, `TEACHING_ASSISTANT`, `STUDENT`).
4. **Tenant Isolation** scopes every query by `organization_id` and verifies classroom/submission ownership on the server.

## Documentation Index

- [PHASE_14_SECURITY_AUDIT.md](./PHASE_14_SECURITY_AUDIT.md)
- [AUTHENTICATION_ARCHITECTURE.md](./AUTHENTICATION_ARCHITECTURE.md)
- [RBAC_PERMISSION_MATRIX.md](./RBAC_PERMISSION_MATRIX.md)
- [MULTI_TENANT_DATA_ISOLATION.md](./MULTI_TENANT_DATA_ISOLATION.md)
- [INSTITUTION_AND_CLASSROOM_MANAGEMENT.md](./INSTITUTION_AND_CLASSROOM_MANAGEMENT.md)
- [ASSIGNMENTS_AND_GRADING.md](./ASSIGNMENTS_AND_GRADING.md)
- [INSTITUTIONAL_ANALYTICS.md](./INSTITUTIONAL_ANALYTICS.md)
- [PHASE_14_SECURITY_TEST_REPORT.md](./PHASE_14_SECURITY_TEST_REPORT.md)
- [PHASE_14_SETUP_AND_ENVIRONMENT.md](./PHASE_14_SETUP_AND_ENVIRONMENT.md)
