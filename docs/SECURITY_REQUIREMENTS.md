# Security Requirements (CodeOrbit)

## 1. Arbitrary Code Execution Isolation (Critical)
- **Zero Host Execution:** User code MUST NEVER run inside the Next.js web server process.
- **Container/Sandbox Isolation:** Execution workers run each job in an ephemeral, non-root sandbox with:
  - `--network=none` (no outbound/inbound network access, preventing SSRF and cryptomining)
  - Read-only root filesystem + size-capped ephemeral `/tmp` wiped after job completion
  - Strict CPU time limit (e.g., 5s–10s), memory cap (e.g., 256MB), PID limit (`--pids-limit=32`), and stdout/stderr truncation (e.g., 64KB)
  - Zero access to production `.env`, database credentials, or internal service tokens.
- **HTML/CSS/JS Preview Isolation:** Rendered inside `<iframe sandbox="allow-scripts">` on a separate origin or `srcdoc` without `allow-same-origin`, preventing cookie/token theft.

## 2. Authentication, Authorization & Entitlements
- **Password Security:** Argon2id hashing; password reset tokens single-use, hashed at rest, short TTL (15–30 min).
- **Session Security:** HTTP-only, `Secure`, `SameSite=Lax` cookies; session rotation on login/privilege change.
- **Server-Side Entitlements:** Every PRO, Trial, Institutional, and Admin action validates permissions on the backend (`EntitlementService` + RBAC). Hiding UI buttons is never treated as authorization.
- **Institutional Isolation:** Organization roles (`ORG_ADMIN`, `INSTRUCTOR`, `STUDENT`) are strictly scoped by `org_id` and never grant global `ADMIN` or cross-org access.

## 3. Application & AI Security
- **Input & Upload Validation:** Zod schema validation on all endpoints; ZIP imports (Replit migration) must enforce max file size, max file count, path-traversal checks (`../` rejection), and zip-bomb protection.
- **SQL & XSS Prevention:** Parameterized Prisma queries; sanitized/escaped Markdown/MDX rendering; strict Content-Security-Policy (CSP) and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
- **AI Key & Abuse Protection:** LLM API keys stored strictly server-side; per-user rate limits + daily token/request quotas tracked in `ai_usage`; prompt-injection mitigation for sensAI.
- **Hidden Test Cases & Gamification Integrity:** Hidden challenge test cases are never serialized to the client; XP is awarded idempotently via unique constraint `[user_id, source_type, source_id]` to prevent repeat-submission farming.
- **Audit Logging:** All admin actions, role changes, org invites, and certificate issuances are recorded in `audit_logs`.
