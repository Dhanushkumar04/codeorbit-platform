# PRO Product Feature Inventory (CodeOrbit PRO Tier)

**Reference Platform:** `https://programiz.pro/` and `https://cdn.mk.programiz.pro/faq`  
**Classification:** `PRO` (with `FREE_TRIAL` / `FREE` onboarding boundaries where noted).

---

## B. Free PRO Tier & Trial Experience
- **Reference URL:** `https://programiz.pro/pricing`, `/login`, `/signup`, `/course/learn-python-basics`
- **Classification:** `FREE` / `FREE_TRIAL`
- **Observed Behavior:**
  - Free account creation via Email, Google, GitHub, or Apple.
  - Enrolling in courses and viewing course outlines is free (`"Enrolling ... is free. To unlock every lesson, choose a plan on the pricing page"`).
  - Public Code Visualizer and basic single-file compiler remain free.
  - FAQ JSON-LD references a 7-day free trial model alongside 14-day refund policy; full lessons, sensAI, persistent multi-file Playground, Challenges, Projects, AI Lab, and Certificates are gated behind active PRO entitlement.
  - Progress is preserved in the database even if a trial or subscription expires.
- **Backend & DB Requirements:** `subscriptions` table (`status`: `free`, `trialing`, `active`, `past_due`, `canceled`, `expired`), `trial_ends_at`, centralized `EntitlementService` enforced on every API route.

---

## C1 & C2. Full Course Catalog, Discovery & Filters
- **Reference URL:** `https://programiz.pro/catalog`, `https://programiz.pro/ai`
- **Classification:** `PRO` (browsing catalog is `SHARED` / public; full course lessons are `PRO`)
- **Observed Behavior:**
  - `113+` catalog items across 12 categories: **Python, AI (RAG, AI Dev Tools), SQL, C, C++, JavaScript, TypeScript, React, Java, Go, HTML/CSS, Git** (plus DSA).
  - Sidebar & top filters: Search courses, Language filter with item counts, Difficulty (`Beginner`, `Intermediate`, `Advanced`), Type (`Courses`, `Guided paths`, `Projects`, `Skill assessments`, `Interview questions`), Sort (`All`, `Newest`, `Most Popular`, `Duration`, `A-Z`, `Z-A`), plus `Most popular` and `New on Programiz PRO` carousels.
  - Course cards show learner count, type badge, `Popular`/`New!` badge, title, category, and duration.
- **Required Pages:** `/catalog`, `/courses/[slug]`
- **Backend & DB Requirements:** `courses`, `course_modules`, `course_lessons`, `programming_languages`, `user_enrollments`.

## C3. Guided Learning Paths & Skill Tracks
- **Reference URL:** `https://programiz.pro/learn/master-python` (11 total paths/tracks observed)
- **Classification:** `PRO`
- **Observed Behavior:** Career-oriented Learning Paths (e.g., Master Python, Master DSA with Python/C++, Master C, Master C++, Master JS, Master Java) and Skill Tracks (e.g., Vanilla JS Games, React App Dev, HTML/CSS/JS + Figma). Displays overview, course sequence, problem/quiz counts, prerequisites, completion %, and Professional Certification eligibility.
- **Required Pages:** `/paths`, `/paths/[slug]`
- **Backend & DB Requirements:** `learning_paths`, `learning_path_courses`, `path_progress`.

## C4. Interactive Learning Environment
- **Reference URL:** `https://programiz.pro/` (laptop interactive preview) & `/course/learn-python-basics`
- **Classification:** `PRO` (first intro lesson may be previewable; full course is `PRO`)
- **Observed Behavior:** Split-screen workspace: Left pane with interactive text lessons (and video lessons where applicable), concept explanations, hints, and exercise prompts; Right pane with built-in code editor (`main.*`, `readme.md`), `Run`, `Submit`, `Output`, instant automated feedback, and automatic progress saving + Prev/Next lesson navigation.
- **Required Pages:** `/learn/[courseSlug]/[lessonSlug]`
- **Backend & DB Requirements:** `course_lessons`, `exercises`, `lesson_progress`, `submissions`, Execution Worker.

## C5. Advanced Code Visualizer
- **Reference URL:** `https://programiz.pro/code-visualizer/python`
- **Classification:** `SHARED` (basic public access `FREE`; advanced algorithm presets & integrated lesson visualization `PRO`)
- **Observed Behavior:** Line-by-line execution, current line highlighting, variable inspection, call stack frames, output tracking, `Prev` / `Run all` / `Pause` / `Next` / `Restart`, speed control (`1x`), interactive `stdin`, and zoomable execution diagrams across Python, DSA, C, Java, JS, SQL.

## C6. Built-in Compiler & Multi-File Playground
- **Reference URL:** `https://programiz.pro/ide/python`
- **Classification:** `PRO` (public UI preview `FREE`; project save/reopen/share/multi-file persistence `PRO`, enforced via `401`/entitlement check)
- **Observed Behavior:** Dark-theme multi-file IDE with `EXPLORER` file tree, create/rename/delete files & folders, editor tabs, `Settings` modal (Font Size, Indentation, Word Wrap, Formatting, Code Completion), `Run` button, `Output` panel, pre-installed data science packages (`numpy`, `pandas`, `matplotlib`), save/reopen/share projects.
- **Required Pages:** `/playground`, `/playground/[projectId]`
- **Backend & DB Requirements:** `playground_projects`, `playground_files`, isolated workspace execution.

## C7. Coding Challenges & Gamification
- **Reference URL:** `https://programiz.pro/community-challenges`, `/community-challenges/python`
- **Classification:** `PRO` (problem browsing `SHARED`; full submission/XP/hints `PRO`)
- **Observed Behavior:** 2,000+ challenges across Python, C, C++, Java, JS, SQL. Filters: Difficulty (`Very Easy` 10 XP, `Easy` 30 XP, `Medium` 50 XP, `Hard` 60 XP, `Expert` 70 XP), Status (`All`, `Solved`, `Attempted`, `Not Started`), and 61 topic tags. Includes `Pick a random challenge`, `Total XP gained`, `Challenges Solved`, daily streaks, and live **Weekly Leaderboard** + Monthly Leaderboard. Hidden test cases validated server-side; no repeat XP farming.
- **Required Pages:** `/challenges`, `/challenges/[language]`, `/challenges/[language]/[slug]`, `/leaderboard`
- **Backend & DB Requirements:** `challenges`, `challenge_test_cases`, `submissions`, `challenge_progress`, `daily_challenges`, `user_streaks`, `xp_transactions`, `achievements`, `user_achievements`, `leaderboard_snapshots`.

## C8. Skill Assessments
- **Reference URL:** `https://programiz.pro/course/practice-python-basics`
- **Classification:** `PRO`
- **Observed Behavior:** Topic-based skill tests and practice suites (e.g., 55+ problems across chapters), difficulty levels, timed/untimed quizzes (MCQ, multi-select, output prediction, find-the-error, fill-in-the-blank, code comprehension), server-calculated scores, explanations, attempt history, and certificate eligibility.
- **Required Pages:** `/assessments`, `/assessments/[slug]`
- **Backend & DB Requirements:** `quizzes`, `quiz_questions`, `quiz_attempts`.

## C9. Interview Preparation
- **Reference URL:** `https://programiz.pro/course/python-interview-questions`
- **Classification:** `PRO`
- **Observed Behavior:** Language-specific interview question collections (Python, SQL, Java, etc.), topic categorization, interactive coding + theory practice, detailed solutions and explanations.
- **Required Pages:** `/interview-prep`, `/interview-prep/[slug]`
- **Backend & DB Requirements:** `interview_collections`, `interview_questions` (or typed `courses` + `exercises`).

## C10. Guided Programming Projects
- **Reference URL:** `https://programiz.pro/course/movie-recommendation-system`
- **Classification:** `PRO`
- **Observed Behavior:** Step-by-step multi-chapter projects (e.g., Netflix-Style Movie Recommendation System, 5 chapters, 3 quizzes) with overview, skills, prerequisites, starter code, milestone validation, and shareable portfolio URLs.
- **Required Pages:** `/projects`, `/projects/[slug]`, `/portfolio/[username]/[projectSlug]`
- **Backend & DB Requirements:** `projects`, `project_steps`, `user_project_progress`.

## C11. sensAI (AI Coding Tutor)
- **Reference URL:** `https://programiz.pro/` & `https://programiz.pro/faq`
- **Classification:** `PRO` (with configurable limited `FREE` / `FREE_TRIAL` allowance)
- **Observed Behavior:** Contextual AI coding mentor embedded in lessons/challenges/compiler. Triggered on-demand (e.g., `"Fix Error"` next to compiler errors or chat prompt). Translates errors into plain English, highlights offending lines, provides step-by-step hints without spoiling full challenge solutions, explains selected code, and reviews code. Server-side AI API keys, rate limits, and per-user quotas.
- **Required Pages:** Embedded drawer/panel across `/learn/*`, `/challenges/*`, `/compiler/*`, `/playground/*`.
- **Backend & DB Requirements:** `ai_usage`, `/api/ai/assist` with rate limiting & entitlement quota check.

## C12. AI Lab
- **Reference URL:** `https://programiz.pro/ai`, `/course/rag-plain-python`
- **Classification:** `PRO`
- **Observed Behavior:** Dedicated AI learning workspace & curriculum covering AI Foundations, Prompting exercises, RAG in Python (building retrieval + generation step-by-step), and AI assistant development.
- **Required Pages:** `/ai-lab`, `/ai-lab/[slug]`
- **Backend & DB Requirements:** `ai_lab_exercises`, `ai_usage`, isolated Python/AI sandbox.

## C13. Certificates
- **Reference URL:** `https://programiz.pro/faq` (Certificates section)
- **Classification:** `PRO`
- **Observed Behavior:** Two tiers: **Completion Certificate** (single course) and **Professional Certificate** (full Learning Path). Generated only when required lessons, assessments, and projects pass. Unique verification ID, public verification URL (`/verify/[certId]`), downloadable PDF/image, LinkedIn share integration. Remains downloadable after subscription cancellation.
- **Required Pages:** `/certificates`, `/verify/[certificateId]`
- **Backend & DB Requirements:** `certificates` (`user_id`, `course_id`/`path_id`, `tier`, `verification_code`, `issued_at`).

## C14. User Profile, Dashboard & Settings
- **Reference URL:** `https://programiz.pro/login`, `/faq`
- **Classification:** `SHARED` (free account) + `PRO` (PRO stats/certificates)
- **Observed Behavior:** Real database-backed dashboard: welcome, enrolled courses, overall progress, completed/pending lessons, solved challenges, streak, XP, recent activity, bookmarks, saved snippets, recommended next lessons. Account settings: profile editing, password reset, email verification, 30-day account deletion grace period, subscription management.
- **Required Pages:** `/dashboard`, `/profile`, `/settings`
- **Backend & DB Requirements:** `users`, `profiles`, `sessions`, `bookmarks`, `code_snippets`, `subscriptions`.
