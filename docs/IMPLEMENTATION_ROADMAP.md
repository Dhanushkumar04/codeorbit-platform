# Implementation Roadmap (CodeOrbit)

The platform will be built incrementally across three testable layers (Free -> PRO -> Institutional), with verification gates after every phase.

| Phase | Scope | Layer | Complexity |
|---|---|---|---|
| **Phase 0** | REA Research, Inventories, Matrices, Architecture & Roadmap | Research | Complete |
| **Phase 1** | Monorepo setup (`apps/web`, `apps/execution-worker`, `packages/*`), Prisma schema, migrations, seed, Design System + Light/Dark theme | Foundation | Medium |
| **Phase 2** | Public Homepage, Mega-menus, Global Search, Responsive Mobile Nav, Footer | Layer 1 (Free) | Low–Medium |
| **Phase 3** | Tutorials (17 tracks), Reference Materials, Example Libraries, Runnable snippets, TOC | Layer 1 (Free) | Medium |
| **Phase 4** | Isolated Execution Worker (Wave 1: Python, JS, TS, SQL 3-pane, HTML/CSS/JS 3-pane) + Compiler UI + Share Shortlinks | Layer 1 (Free) | High |
| **Phase 5** | User Authentication, Dashboard (real DB stats), Bookmarks, Profile & Settings | Shared | Medium |
| **Phase 6** | Entitlement Engine (`FREE`, `FREE_TRIAL`, `PRO`), Course Catalog + Filters, Learning Paths, Split-Screen Interactive Lessons | Layer 2 (PRO) | High |
| **Phase 7** | Coding Challenges (visible/hidden test runner), Skill Assessments/Quizzes, Interview Prep, Gamification (XP, Streaks, Leaderboards) | Layer 2 (PRO) | High |
| **Phase 8** | Code Visualizer (Instrumented Python/JS/C trace engine, Call Stack & Memory Diagram, Step Timeline, `stdin` pause/resume) | Shared / PRO | High |
| **Phase 9** | Multi-File Cloud Playground (`/playground`), Guided Portfolio Projects & Shareable Links, Certificates & `/verify/[id]` | Layer 2 (PRO) | High |
| **Phase 10** | sensAI Contextual Coding Tutor + AI Lab (Prompting & RAG courses) + Rate/Quota Enforcement | Layer 2 (PRO) | Medium–High |
| **Phase 11** | Expanded Compiler Languages (Wave 2 & 3: C, C++, Java, Go, Rust, C#, PHP, Swift, Kotlin, Ruby, R, Scala, Dart) | Layer 1 (Free) | Medium–High |
| **Phase 12** | Institutional Module (Orgs, RBAC, Classrooms, Assignments, Replit ZIP Import, Analytics, LMS Adapter Architecture) | Layer 3 (Inst.) | High |
| **Phase 13** | Admin Panel (Users, Content CMS, Execution Health, Audit Logs) | Admin | Medium |
| **Phase 14** | Full QA, Security Audit, Performance/Accessibility Optimization, E2E Playwright Suite | Hardening | Medium |
| **Phase 15** | Production Deployment Config & Optional Desktop Shell (Electron/Tauri) Packaging | Release | Medium |

---

## Phase 10 (CodeOrbit PRO Learning Paths & Premium Course Platform) — Completed
- **Status:** Complete (`feature/pro-learning-platform`)
- **Delivered:** `/pro` dashboard, `/pro/paths` & `/pro/paths/[slug]` (6 learning paths), `/pro/courses` & `/pro/courses/[slug]` (43 course records, 3 complete courses with 48 lessons), `/pro/courses/[slug]/learn` (interactive Judge0 & SQLite execution), local anonymous progress persistence (`pro_progress.db` + Zustand), and server-side entitlement enforcement (`FREE`, `PRO_PREVIEW`, `PRO_DEMO_ACCESS`, `PRO_LOCKED`).

---

## Phase 11 (Coding Challenges, Practice Problems & Assessments) — Completed
- **Status:** Complete (`feature/coding-challenges-assessments`)
- **Delivered:** `/practice`, `/practice/[slug]`, `/practice/topics`, `/practice/topics/[slug]`, `/practice/dashboard` (100 original coding problems: 40 Easy, 40 Medium, 20 Hard; automated Judge0 judging with bounded concurrency & hidden test protection; submission history & bookmarks), and `/assessments`, `/assessments/[slug]`, `/assessments/[slug]/attempt`, `/assessments/[slug]/result/[attemptId]` (10 assessments: 8 published, 2 upcoming; server-enforced deadlines, immutable submitted attempts, MCQ + coding scoring).

---

## Phase 12 (Projects, Gamification & Certificates) — Completed
- **Status:** Complete (`feature/projects-gamification-certificates`)
- **Delivered:** `/projects`, `/projects/[slug]`, `/projects/[slug]/workspace`, `/projects/[slug]/submission`, `/projects/dashboard` (15 original guided projects: 5 Beginner, 5 Intermediate, 5 Advanced; 12 Free, 3 PRO; Phase 5 Multi-file Playground reuse; server-side milestone & submission verification); `/gamification` (server-authoritative idempotent XP ledger, quadratic level formula, IANA timezone-aware daily streaks, 22 achievements wired across Phases 10–12); `/certificates`, `/certificates/[certificateId]`, `/certificates/verify/[verificationCode]` (server-verified eligibility, pure-TS A4 Landscape PDF 1.4 generator with 29×29 QR matrix, public verification, and revocation).

---

## Phase 13 (AI Learning Features — AI Tutor, SensAI & AI Lab) — Completed
- **Status:** Complete (`feature/ai-learning-platform`)
- **Delivered:** Provider-independent `packages/ai` (`gemini`, `openai`, `compatible` via Node 22 `fetch`, SSE streaming, fallback, Zod structured JSON parsing); `/ai-tutor`, `/ai-tutor/chat/[conversationId]`, `/ai-tutor/history`, `/ai-tutor/settings` (7 tutor modes, context attachment, persistent owner-isolated history); `/sensai`, `/sensai/assessment`, `/sensai/roadmap`, `/sensai/insights`, `/sensai/recommendations` (16-skill taxonomy, deterministic scoring, server-scored assessments, versioned roadmaps); `/ai-lab`, `/ai-lab/history`, `/ai-lab/[sessionId]` (Monaco editor + diff preview with Accept/Reject, 10 AI actions, Judge0 execution).

---

## Phase 14 (Institutional & Educator Platform) — Completed
- **Status:** Complete (`feature/institutional-educator-platform`)
- **Delivered:** Node.js 22 `scrypt` + DB-backed `HttpOnly` session authentication (`/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `/account`, `/account/security`), centralized RBAC (`OWNER`, `ADMIN`, `EDUCATOR`, `TEACHING_ASSISTANT`, `STUDENT`), versioned multi-tenant SQLite schema (`phase14.db`), organization onboarding & invitations (`/institutions`, `/institutions/[organizationSlug]`), classrooms & hashed join codes (`/classroom/[classroomId]`, `/educator`), assignments, versioned submissions, grading, classroom/org analytics, formula-safe CSV grade export, and audit logging.

---

## Phase 15 (Production Hardening, Super-Admin & Deployment Readiness) — Completed
- **Status:** Complete (`feature/production-hardening`)
- **Delivered:** Auth & CSRF security audit (`verifySameOriginRequest`), structured redacting logger, `/api/health`, PostgreSQL driver/migration adapter, Resend email delivery adapter, and audited `SUPER_ADMIN` platform console (`/admin`, `/api/admin/overview`, `/api/admin/users`, `/api/admin/organizations`).
