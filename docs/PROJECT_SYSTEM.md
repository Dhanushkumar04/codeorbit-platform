# Guided Projects System

## Catalog & Scope

`apps/web/src/lib/projects/catalog.ts` defines 15 original guided projects across 3 difficulty tiers and 7 categories:

- **Beginner (5):** Personal Portfolio Website, Calculator Application, Number Guessing Game, Student Grade Calculator, To-Do List Application
- **Intermediate (5):** Expense Tracker, Weather Dashboard UI, Library Management System (`PRO`), URL Shortener Service, Markdown Note Editor
- **Advanced (5):** Blogging Platform, Full Stack Task Management Application, Online Quiz Application, Data Analysis Dashboard (`PRO`), Inventory Management System (`PRO`)

## Workspace Reuse (Phase 5 Integration)

Guided Projects reuse the Phase 5 Multi-file Playground (`WebPlaygroundWorkspace` + `SavedProject` in `apps/web/src/lib/playground/projectStore.ts`):

- Starting a project (`POST /api/guided-projects/[slug]/start`) checks PRO entitlement (`evaluateCourseAccess`) and creates a `PRIVATE` Phase 5 `SavedProject` seeded with the project's `starterFiles` and `starterFolders`.
- Re-starting an already-started project returns the existing workspace (`reused: true`) without duplicating workspaces or XP.
- `/projects/[slug]/workspace` embeds `<WebPlaygroundWorkspace />` alongside the interactive milestone checklist.

## Milestone Verification & Submission

- **Milestone Verification (`POST /api/guided-projects/[slug]/milestones/[milestoneId]/complete`):**
  - `WORKSPACE_CHECK`: inspects the learner's `SavedProject` files on the server for `requiredFiles` and `requiredSnippets` (case-insensitive substring checks). Returns HTTP 400 with missing requirements if incomplete.
  - `SELF_REPORTED`: records completion directly.
- **Project Submission (`POST /api/guided-projects/[slug]/submit`):**
  - Validates that required submission files exist in the linked workspace and records a submission (`COMPLETED` when all milestones and required files are satisfied, or `NEEDS_REVISION` with actionable feedback).
  - Awards `PROJECT_COMPLETED` XP idempotently upon `COMPLETED` status and triggers achievement evaluation.

## API Endpoints & Pages

- **Pages:** `/projects`, `/projects/[slug]`, `/projects/[slug]/workspace`, `/projects/[slug]/submission`, `/projects/dashboard`
- **API Routes:**
  - `GET /api/guided-projects`
  - `GET /api/guided-projects/dashboard`
  - `GET /api/guided-projects/[slug]`
  - `POST /api/guided-projects/[slug]/start`
  - `GET /api/guided-projects/[slug]/progress`
  - `POST /api/guided-projects/[slug]/milestones/[milestoneId]/complete`
  - `POST /api/guided-projects/[slug]/submit`
  - `GET /api/guided-projects/[slug]/submissions`
