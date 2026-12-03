# API Design Specification (REST + Zod Schemas)

All endpoints return structured JSON (`{ data, error, meta }`) and validate inputs with Zod.

## 1. Public & Free Content APIs
- `GET /api/health` — System + Execution Worker health check
- `GET /api/search?q=&type=&difficulty=&page=` — Full-text search across tutorials, references, examples, courses, challenges
- `GET /api/compilers/languages` — Active compiler languages, extensions, and sample programs
- `POST /api/execute` — Submit code + stdin for isolated execution (`{ language, code, stdin }`) -> `{ stdout, stderr, exitCode, durationMs, status }`
- `POST /api/visualize` — Submit code + stdin for instrumented trace -> `{ steps: TraceStep[], totalSteps, truncated }`
- `GET /api/snippets/[shortId]` & `POST /api/snippets` & `DELETE /api/snippets/[shortId]`
- `GET /api/tutorials/[language]` & `GET /api/tutorials/[language]/[slug]`
- `GET /api/references/[language]` & `GET /api/examples/[language]`

## 2. Auth, User & Subscription APIs
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/reset-password`
- `GET /api/dashboard` — Authenticated user's courses, progress, XP, streak, bookmarks, snippets
- `GET /api/entitlements` — Current user's resolved permissions (`FREE`, `FREE_TRIAL`, `PRO`, `INSTITUTION`)
- `POST /api/subscriptions/trial` — Activate configurable free trial (server-validated, one per user)

## 3. PRO Learning, Playground, Challenges & AI APIs
- `GET /api/courses` — Filterable catalog (`q`, `lang`, `level`, `type`, `sort`)
- `GET /api/paths/[slug]` & `POST /api/courses/[slug]/enroll`
- `POST /api/lessons/[lessonId]/submit` — Run exercise code against lesson tests & persist `lesson_progress`
- `GET /api/playground` | `POST /api/playground` | `PUT /api/playground/[id]` | `DELETE /api/playground/[id]` (Requires `PRO`/`FREE_TRIAL`/`INSTITUTION`, returns `401`/`403` otherwise)
- `GET /api/challenges` | `POST /api/challenges/[id]/run` (visible tests) | `POST /api/challenges/[id]/submit` (hidden tests + XP award)
- `POST /api/quizzes/[id]/attempt` — Server-side grading & score calculation
- `POST /api/ai/assist` — sensAI contextual help (`{ mode: 'fix_error' | 'explain' | 'hint', code, error, lessonId, challengeId }`) with rate limit & quota check
- `GET /api/certificates` | `POST /api/certificates/claim` | `GET /api/certificates/verify/[code]`

## 4. Institutional & Admin APIs
- `GET /api/institution/[orgSlug]/overview` (`ORG_ADMIN` / `INSTRUCTOR`)
- `POST /api/institution/[orgSlug]/invites` (`ORG_ADMIN`)
- `POST /api/institution/[orgSlug]/classrooms` & `POST /api/institution/[orgSlug]/assignments` (`INSTRUCTOR`)
- `POST /api/institution/[orgSlug]/assignments/import-zip` — Replit ZIP import into starter Playground
- `GET /api/institution/[orgSlug]/reports` — Exportable cohort analytics
- `GET /api/admin/metrics`, `POST /api/admin/content/*`, `PATCH /api/admin/users/[id]` (`ADMIN` only)
