# Updated Feature Verification Matrix (Free + PRO + Institution)

This matrix mirrors [FEATURE_VERIFICATION_MATRIX.md](./FEATURE_VERIFICATION_MATRIX.md) with explicit tracking for every requirement from both the Master Prompt and the Supplemental Free/PRO/Institutional specification.

| ID | Feature | Product | Free/Paid | Page | Backend | Database | Test Status | Completion |
|---|---|---|---|---|---|---|---|---|
| F-01 | Public Homepage & Mega-Menus | Core Web | `FREE` | `/` | `/api/catalog/summary` | `programming_languages`, `tutorials` | Not Tested | Research Complete |
| F-02 | Global Search & Pagination | Discovery | `SHARED` | `/search` | `/api/search` | GIN FTS indexes | Not Tested | Research Complete |
| F-03 | 19-Language Compiler Directory | Compilers | `FREE` | `/compiler/[language]` | `/api/compilers/languages` | `programming_languages` | Not Tested | Research Complete |
| F-04 | Standard Compiler Editor & Execution | Compilers | `FREE` | `/compiler/[language]` | `/api/execute` + Worker | `execution_logs` | Not Tested | Research Complete |
| F-05 | Python Interactive Shell (REPL) | Compilers | `FREE` | `/compiler/python` | WS/SSE Worker session | `execution_logs` | Not Tested | Research Complete |
| F-06 | SQL 3-Pane IDE & Live Tables | Compilers | `FREE` | `/compiler/sql` | `/api/execute/sql` | Ephemeral SQLite/PG sandbox | Not Tested | Research Complete |
| F-07 | HTML/CSS/JS Multi-File Web IDE | Compilers | `FREE` | `/compiler/html` | Client sandbox iframe | `code_snippets` | Not Tested | Research Complete |
| F-08 | Code Snippet Share & Shortlinks | Compilers | `SHARED` | `/s/[shortId]` | `/api/snippets` | `code_snippets` | Not Tested | Research Complete |
| F-09 | 17-Track Programming Tutorials | Tutorials | `FREE` | `/tutorials/[language]/[slug]` | `/api/tutorials` | `tutorials`, `tutorial_lessons` | Not Tested | Research Complete |
| F-10 | Runnable Lesson Examples & TOC | Tutorials | `FREE` | `/tutorials/[language]/[slug]` | `/api/execute` | `tutorial_examples` | Not Tested | Research Complete |
| F-11 | Searchable Reference Materials | References | `FREE` | `/tutorials/[language]/references` | `/api/references` | `reference_entries` | Not Tested | Research Complete |
| F-12 | Categorized Example Libraries | Examples | `FREE` | `/tutorials/[language]/examples` | `/api/examples` | `code_examples` | Not Tested | Research Complete |
| F-13 | Public Code Visualizer (Python, C, JS, Java, SQL, DSA) | Visualizer | `SHARED` | `/visualizer/[language]` | `/api/visualize` + Tracer | `visualizer_presets` | Not Tested | Research Complete |
| F-14 | User Authentication (Email/Password, Session, Reset) | Auth | `SHARED` | `/login`, `/signup`, `/reset-password` | `/api/auth/*` | `users`, `sessions`, `profiles` | Not Tested | Research Complete |
| F-15 | User Dashboard & Real Progress | Dashboard | `SHARED` | `/dashboard` | `/api/dashboard` | `lesson_progress`, `bookmarks` | Not Tested | Research Complete |
| F-16 | Free Trial & Entitlement Engine | Billing/Auth | `FREE_TRIAL` | `/pro/courses/[slug]/learn` | `entitlements.ts` | Server-side evaluation | Passed (Vitest + E2E) | Phase 10 Core Complete (No billing/auth yet) |
| F-17 | PRO Course Catalog & Faceted Filters | Courses | `SHARED` | `/pro/courses` | `/api/pro/courses` | `courses.ts` (43 courses) | Passed (Vitest + E2E) | Phase 10 Complete |
| F-18 | Guided Learning Paths & Skill Tracks | Courses | `PRO` | `/pro/paths`, `/pro/paths/[slug]` | `/api/pro/paths` | `paths.ts` (6 paths) | Passed (Vitest + E2E) | Phase 10 Complete |
| F-19 | Interactive Split-Screen Lessons | Courses | `PRO` | `/pro/courses/[slug]/learn` | `/api/pro/courses/[slug]/lessons/[lessonSlug]` | `pro_progress.db` + 48 lessons | Passed (Vitest + E2E) | Phase 10 Complete (3 full courses) |
| F-20 | Multi-File Cloud Playground (`/playground`) | Playground | `PRO` | `/playground/[id]` | `/api/playground/*` | `playground_projects`, `playground_files` | Not Tested | Research Complete |
| F-21 | Coding Challenges & Hidden Test Runner | Challenges | `PRO` | `/practice`, `/practice/[slug]` | `/api/practice/submit` | `practice_submissions`, `practice_bookmarks` | Passed (Vitest + E2E) | Phase 11 Complete (100 problems) |
| F-22 | XP, Streaks, Badges & Leaderboards | Gamification | `PRO` | `/gamification` | `/api/gamification/*`, `/api/achievements` | `user_xp_transactions`, `user_streaks`, `user_activity_days`, `user_achievements` | Passed (Vitest + E2E) | Phase 12 Complete (XP, Streaks, 22 Achievements) |
| F-23 | Skill Assessments & Quizzes | Assessments | `PRO` | `/assessments`, `/assessments/[slug]` | `/api/assessments/*` | `assessment_attempts`, `assessment_answers` | Passed (Vitest + E2E) | Phase 11 Complete (8 published, 2 upcoming) |
| F-24 | Interview Preparation Collections | Interview | `PRO` | `/interview-prep/[slug]` | `/api/interview/*` | `courses`, `exercises` | Not Tested | Research Complete |
| F-25 | Guided Portfolio Projects | Projects | `PRO` | `/projects`, `/projects/[slug]`, `/projects/[slug]/workspace`, `/projects/dashboard` | `/api/guided-projects/*` | `project_user_progress`, `project_milestone_completions`, `project_submissions` | Passed (Vitest + E2E) | Phase 12 Complete (15 Guided Projects) |
| F-26 | sensAI Contextual Coding Tutor | AI | `PRO` | `/ai-tutor`, `/sensai` | `/api/ai-tutor/*`, `/api/sensai/*` | `ai_conversations`, `ai_messages`, `sensai_assessments`, `sensai_roadmaps` | Passed (Vitest mocked + Browser E2E) | Phase 13 Complete (Live LLM unverified without API key) |
| F-27 | AI Lab (Prompting & RAG Courses) | AI | `PRO` | `/ai-lab`, `/ai-lab/[sessionId]` | `/api/ai-lab/*` | `ai_lab_sessions`, `ai_lab_action_history`, `ai_usage_events` | Passed (Vitest mocked + Browser E2E) | Phase 13 Complete (Live LLM unverified without API key) |
| F-28 | Completion & Professional Certificates | Certificates | `PRO` | `/certificates`, `/certificates/[certificateId]`, `/certificates/verify/[verificationCode]` | `/api/certificates/*` | `certificates` | Passed (Vitest + E2E) | Phase 12 Complete (PDF + QR + Verify + Revoke) |
| F-29 | Institutional Orgs, Roles & Licenses | Institution | `INSTITUTION` | `/institutions`, `/institutions/[organizationSlug]` | `/api/institutions/*` | `organizations`, `organization_memberships`, `invitations` | Passed (Vitest + E2E) | Phase 14 Complete (Auth + RBAC + Multi-tenant) |
| F-30 | Classrooms, Assignments & ZIP Import | Institution | `INSTITUTION` | `/classroom/[classroomId]`, `/educator` | `/api/classrooms/*`, `/api/assignments/*`, `/api/submissions/*` | `classrooms`, `classroom_memberships`, `assignments`, `assignment_submissions` | Passed (Vitest + E2E) | Phase 14 Complete (Join codes, grading, submissions) |
| F-31 | Institutional Analytics & LMS Sync | Institution | `INSTITUTION` | `/institutions/[organizationSlug]`, `/classroom/[classroomId]` | `/api/institutions/[slug]/analytics`, `/api/classrooms/[classroomId]/analytics`, `/export` | `audit_logs`, `assignment_submissions` | Passed (Vitest + E2E) | Phase 14 Complete (Analytics, CSV export, Audit logs) |
| F-32 | Admin Panel (Users, Content, Health) | Admin | `SHARED` | `/admin`, `/api/health` | `/api/admin/*` | `auth_users`, `organizations`, `audit_logs` | Passed (Vitest + E2E) | Phase 15 Complete (SUPER_ADMIN + CSRF + Health) |
