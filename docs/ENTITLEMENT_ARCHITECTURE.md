# Entitlement Architecture (Phase 10)

## Access States
- `FREE`: Openly accessible without PRO (e.g., `python-fundamentals`).
- `PRO_PREVIEW`: Designated introductory lessons inside a `PRO` course (e.g., Lessons 1–2 of `javascript-fundamentals` and `sql-for-data-analysis`).
- `PRO_DEMO_ACCESS`: Local non-production development/testing mode controlled strictly by `CODEORBIT_PRO_DEMO_MODE=true` (disabled when `NODE_ENV === 'production'`).
- `PRO_LOCKED`: Protected premium content; server returns HTTP `403` from `/api/pro/courses/[slug]/lessons/[lessonSlug]` and `lesson: null` in Server Components.

## Security Guarantees
- Access decisions are evaluated server-side in `apps/web/src/lib/pro/entitlements.ts`.
- No bypasses via query parameters, `localStorage`, or client-controlled headers are accepted.
- Protected lesson bodies are never serialized into catalog payloads, course detail payloads, or unauthorized API/RSC responses.
- Future account-level entitlements will plug into `EntitlementContext` once user authentication and subscription records are introduced.
