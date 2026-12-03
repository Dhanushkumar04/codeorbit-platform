# CodeOrbit Page Structure & Sitemap

## 1. Public & Free Learning Routes
- `/` — Homepage (Hero, 18+ Compilers grid, 17 Tutorials grid, Interactive PRO preview, Value pillars, FAQ, Footer)
- `/search` — Global Search (`?q=`, category/difficulty filters, pagination)
- `/compiler` — Default Online Compiler (Python)
- `/compiler/[language]` — Language-specific Compiler (`python`, `javascript`, `typescript`, `c`, `cpp`, `java`, `csharp`, `php`, `go`, `rust`, `kotlin`, `swift`, `ruby`, `r`, `scala`, `dart`, `sql`, `html`, `react`)
- `/s/[shortId]` — Shared Code Snippet viewer/forker
- `/visualizer` & `/visualizer/[language]` — Standalone Code Visualizer (`python`, `c`, `javascript`, `java`, `sql`, `dsa`)
- `/tutorials` — All Tutorial Tracks Directory
- `/tutorials/[language]` — Language Hub (Curriculum chapters, Run Online CTA, First Program)
- `/tutorials/[language]/[lessonSlug]` — Tutorial Lesson (Chapter accordion sidebar, On-page TOC drawer, Runnable snippets, Prev/Next, Related)
- `/tutorials/[language]/references` — Reference Categories Hub
- `/tutorials/[language]/references/[category]` — Category Function/Method Index
- `/tutorials/[language]/references/[category]/[slug]` — Reference Detail Page
- `/tutorials/[language]/examples` — Examples Directory (Category filters + numbered list)
- `/tutorials/[language]/examples/[slug]` — Example Detail Page

## 2. PRO Learning & Practice Routes
- `/catalog` — Full Course Catalog (Search, Language, Difficulty, Type, Sort, Carousels)
- `/paths` & `/paths/[slug]` — Guided Learning Paths & Skill Tracks
- `/courses/[slug]` — Course Overview, Syllabus, Prerequisites, Enroll CTA
- `/learn/[courseSlug]/[lessonSlug]` — Split-screen Interactive Lesson + Editor + sensAI
- `/playground` & `/playground/[projectId]` — Multi-file Cloud Playground IDE
- `/challenges`, `/challenges/[language]`, `/challenges/[language]/[slug]` — Coding Challenges & Weekly Leaderboard
- `/assessments` & `/assessments/[slug]` — Skill Assessments & Quizzes
- `/interview-prep` & `/interview-prep/[slug]` — Interview Preparation Suites
- `/projects` & `/projects/[slug]` — Guided Portfolio Projects
- `/portfolio/[username]/[projectSlug]` — Public Shareable Project Showcase
- `/ai-lab` & `/ai-lab/[slug]` — AI Lab (Prompting, RAG, AI Foundations)
- `/leaderboard` — Weekly & Monthly XP Leaderboards
- `/pricing` — Subscription Plans (`FREE`, `PRO` Monthly/6-Mo/Annual, Institutional link, FAQ)
- `/faq` — Categorized FAQ Accordion Page

## 3. Authenticated User Routes
- `/login`, `/signup`, `/reset-password`, `/verify-email` — Auth Flows
- `/dashboard` — Learner Dashboard (Enrolled courses, XP, Streak, Activity calendar, Bookmarks, Snippets)
- `/profile` — Public/Private User Profile
- `/settings` — Account, Password, Theme, Subscription Management
- `/certificates` — Earned Completion & Professional Certificates
- `/verify/[certificateId]` — Public Certificate Verification Page

## 4. Institutional & Admin Routes
- `/for-educators` — Institutional / Educators Landing & Pilot Request Page
- `/institution/[orgSlug]` — Organization Overview & Seat License Management
- `/institution/[orgSlug]/members` — Members, Invitations & Roles (`ORG_ADMIN`, `INSTRUCTOR`, `STUDENT`)
- `/institution/[orgSlug]/classrooms` & `/institution/[orgSlug]/classrooms/[classId]` — Classrooms, Assignments, Replit ZIP Import
- `/institution/[orgSlug]/reports` — Cohort Progress, Assessment Analytics & LMS Sync
- `/admin` — Admin Dashboard (RBAC-protected: Users, Content CMS, Execution Health, Feature Flags, Audit Logs)
