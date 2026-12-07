# Institution & Classroom Management

## Organizations (`/institutions`, `/institutions/[organizationSlug]`)
- Authenticated users can create an organization (creator becomes `OWNER`).
- Supports `ACTIVE`, `SUSPENDED`, and `ARCHIVED` statuses, AI feature policy toggles (`aiTutorEnabled`, `aiLabEnabled`, `sensaiEnabled`), member role updates, and member removal.
- **Invitations:** SHA-256 hashed single-use tokens with expiration, email-matching enforcement, revocation, and duplicate prevention. Without an external email provider, development-only invitation tokens are returned cleanly.

## Classrooms (`/classroom/[classroomId]`, `/educator`)
- Authorized educators/admins create classrooms inside their organization.
- **Join Codes:** Cryptographically random `CO-...` codes stored as SHA-256 hashes with 14-day expiration, rate-limited redemption, and minimum `STUDENT` role assignment.
