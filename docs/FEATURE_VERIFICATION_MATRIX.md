# Feature Verification Matrix

**Statuses:** `Not Started` | `Research Complete` | `Planned` | `In Progress` | `Implemented` | `Partially Implemented` | `Verified` | `Blocked`  
**Free/Paid Labels:** `FREE` | `PRO` | `INSTITUTION` | `FREE_TRIAL` | `SHARED`

> Note: No feature may be marked `Verified` until automated tests and end-to-end workflow checks pass after implementation.

| ID | Feature | Product | Free/Paid | Page | Backend | Database | Test Status | Completion |
|---|---|---|---|---|---|---|---|---|
| F-01 | Public Homepage & Responsive Navigation (`/`) | Core Web | `FREE` | `/` | Static / SSR | Not required | Passed (3 Vitest + Live Browser) | Verified |
| F-02 | Global Search & Pagination | Discovery | `SHARED` | `/search` | `/api/search` | GIN FTS indexes | Not Tested | Research Complete |
| F-03 | 10-Language Compiler Console (Phase 1+2: Python, C, C++, Java, JS, PHP, TS, C#, Go, Rust) | Compilers | `FREE` | `/compiler/[language]` | `/api/languages` | Not required (Registry) | Passed (12 Vitest + 19 Live) | Verified |
| F-04 | Standard Compiler Editor & Execution (Run, Stop, Reset, Copy, Download, Theme, Stdin/Stdout/Stderr) | Compilers | `FREE` | `/compiler/[language]` | `/api/execute` (Judge0 CE) | Not required | Passed (12 Vitest + 19 Live) | Verified |
| F-05 | Python Interactive Shell (REPL) | Compilers | `FREE` | `/compiler/python` | WS/SSE Worker session | `execution_logs` | Not Tested | Research Complete |
| F-06 | SQL 3-Pane IDE & Sample DB (`/sql`, SQLite 3) | Compilers | `FREE` | `/sql` | `/api/sql/*` (`node:sqlite`) | Session `:memory:` SQLite | Passed (9 Vitest) | Verified |
| F-07 | HTML/CSS/JS Live Web Playground (`/playground/web`) | Compilers | `FREE` | `/playground/web` | Client sandboxed iframe (`allow-scripts`) | `localStorage` prefs | Passed (6 Vitest + Live Browser) | Verified |
| F-08 | Code Sharing & Multi-File Cloud Projects (`/playground/web/project/[id]`) | Playground | `SHARED` | `/playground/web/project/[projectId]` | `/api/projects*` (SQLite) | `projects.db` (`node:sqlite`) | Passed (8 Vitest) | Verified |
| F-09 | 5-Track Programming Tutorials (`/learn`, 62 lessons: Python 25, C 9, C++ 9, Java 9, JS 10) | Tutorials | `FREE` | `/learn/[language]/[slug]` | Static content + Search | `localStorage` progress | Passed (7 Vitest + Live Browser) | Verified |
| F-10 | Runnable Lesson Examples, TOC & Visualizer Handoff | Tutorials | `FREE` | `/learn/[language]/[slug]` | `/api/execute` | Not required | Passed (Vitest + Live 5 Langs) | Verified |
| F-11 | Searchable Reference Materials | References | `FREE` | `/tutorials/[language]/references` | `/api/references` | `reference_entries` | Not Tested | Research Complete |
| F-12 | Categorized Example Libraries | Examples | `FREE` | `/tutorials/[language]/examples` | `/api/examples` | `code_examples` | Not Tested | Research Complete |
| F-13 | Interactive Code Visualizer (Python & JavaScript) | Visualizer | `SHARED` | `/visualizer` | `/api/visualize` (Judge0 CE) | Not required | Passed (9 Vitest + Live Browser) | Verified |
| F-14 | User Authentication (Email/Password, Session, Reset) | Auth | `SHARED` | `/login`, `/signup`, `/reset-password` | `/api/auth/*` | `users`, `sessions`, `profiles` | Not Tested | Research Complete |
| F-15 | User Dashboard & Real Progress | Dashboard | `SHARED` | `/dashboard` | `/api/dashboard` | `lesson_progress`, `bookmarks` | Not Tested | Research Complete |
| F-16 | Free Trial & Entitlement Engine | Billing/Auth | `FREE_TRIAL` | `/pricing`, `/settings` | `EntitlementService` | `subscriptions` | Not Tested | Research Complete |
| F-17 | PRO Course Catalog & Faceted Filters | Courses | `SHARED` | `/catalog` | `/api/courses` | `courses`, `programming_languages` | Not Tested | Research Complete |
| F-18 | Guided Learning Paths & Skill Tracks | Courses | `PRO` | `/paths/[slug]` | `/api/paths` | `learning_paths`, `learning_path_courses` | Not Tested | Research Complete |
| F-19 | Interactive Split-Screen Lessons | Courses | `PRO` | `/learn/[course]/[lesson]` | `/api/lessons/[id]/submit` | `course_lessons`, `lesson_progress` | Not Tested | Research Complete |
| F-20 | Multi-File Cloud Playground (`/playground`) | Playground | `PRO` | `/playground/[id]` | `/api/playground/*` | `playground_projects`, `playground_files` | Not Tested | Research Complete |
| F-21 | Coding Challenges & Hidden Test Runner | Challenges | `PRO` | `/challenges/[lang]/[slug]` | `/api/challenges/[id]/submit` | `challenges`, `challenge_test_cases`, `submissions` | Not Tested | Research Complete |
| F-22 | XP, Streaks, Badges & Leaderboards | Gamification | `PRO` | `/leaderboard`, `/dashboard` | `/api/gamification/*` | `xp_transactions`, `user_streaks`, `achievements`, `leaderboard_snapshots` | Not Tested | Research Complete |
| F-23 | Skill Assessments & Quizzes | Assessments | `PRO` | `/assessments/[slug]` | `/api/quizzes/[id]/attempt` | `quizzes`, `quiz_questions`, `quiz_attempts` | Not Tested | Research Complete |
| F-24 | Interview Preparation Collections | Interview | `PRO` | `/interview-prep/[slug]` | `/api/interview/*` | `courses`, `exercises` | Not Tested | Research Complete |
| F-25 | Guided Portfolio Projects | Projects | `PRO` | `/projects/[slug]` | `/api/projects/*` | `projects`, `project_steps` | Not Tested | Research Complete |
| F-26 | sensAI Contextual Coding Tutor | AI | `PRO` | Embedded Drawer | `/api/ai/assist` | `ai_usage` | Not Tested | Research Complete |
| F-27 | AI Lab (Prompting & RAG Courses) | AI | `PRO` | `/ai-lab/[slug]` | `/api/ai-lab/*` | `courses`, `ai_usage` | Not Tested | Research Complete |
| F-28 | Completion & Professional Certificates | Certificates | `PRO` | `/certificates`, `/verify/[id]` | `/api/certificates/*` | `certificates` | Not Tested | Research Complete |
| F-29 | Institutional Orgs, Roles & Licenses | Institution | `INSTITUTION` | `/institution/[org]` | `/api/institution/*` | `organizations`, `organization_members`, `organization_licenses` | Not Tested | Research Complete |
| F-30 | Classrooms, Assignments & ZIP Import | Institution | `INSTITUTION` | `/institution/[org]/classrooms` | `/api/classrooms/*` | `classrooms`, `assignments`, `assignment_submissions` | Not Tested | Research Complete |
| F-31 | Institutional Analytics & LMS Sync | Institution | `INSTITUTION` | `/institution/[org]/reports` | `/api/lms/*` | `lms_integrations`, `audit_logs` | Not Tested | Research Complete |
| F-32 | Admin Panel (Users, Content, Health) | Admin | `SHARED` | `/admin/*` | `/api/admin/*` | All tables + `audit_logs` | Not Tested | Research Complete |
| F-33 | Programming Reference Platform (125 entries, 5 languages, search, runnable examples) | Free | `FREE` | `/reference`, `/reference/[language]`, `/reference/[language]/[slug]` | `/api/execute`, `/api/visualize` | Static TypeScript catalog + `ReferenceEntrySchema` | Tested | Phase 9 Complete |
