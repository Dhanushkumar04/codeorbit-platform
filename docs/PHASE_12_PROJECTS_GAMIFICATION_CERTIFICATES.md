# Phase 12 — Projects, Gamification & Certificates

## Overview

Phase 12 delivers a unified **Guided Projects, Gamification & Certificates** ecosystem for CodeOrbit on branch `feature/projects-gamification-certificates`, connecting Phase 5 (Multi-file Playground), Phase 8 (Tutorials), Phase 9 (Reference), Phase 10 (PRO Learning Paths & Courses), and Phase 11 (Coding Challenges & Assessments) while preserving every existing feature from Phases 1–11.

## Architecture Summary

- **Shared Contracts (`packages/shared/src/phase12.ts`):** TypeScript interfaces and Zod validation schemas for guided projects, milestones, submissions, XP transactions, level progress, streaks, achievements, certificate eligibility, issued certificates, and verification responses.
- **SQLite Persistence (`apps/web/src/lib/phase12/db.ts`):** Node `sqlite` (`DatabaseSync`) schema storing `project_user_progress`, `project_milestone_completions`, `project_submissions`, `user_xp_transactions`, `user_streaks`, `user_activity_days`, `user_achievements`, and `certificates` with owner-cookie isolation (`codeorbit_owner_token`) and test reset helper `resetPhase12DbForTests()`.
- **Guided Projects (`apps/web/src/lib/projects/`):** 15 original guided projects across 5 Beginner, 5 Intermediate, and 5 Advanced tracks (12 FREE, 3 PRO), reusing the Phase 5 Multi-file Playground (`WebPlaygroundWorkspace` + `SavedProject`) under `/api/guided-projects/*` to avoid collision with Phase 5's `/api/projects/*`.
- **Gamification (`apps/web/src/lib/gamification/`):** Server-authoritative XP ledger (`xp_transactions` with idempotent `sourceType + sourceId` keys), quadratic level progression (`threshold(L) = 25 * (L - 1) * (L + 2)`), IANA timezone-aware daily streaks, and 22 achievements evaluated server-side.
- **Certificates (`apps/web/src/lib/certificates/`):** Server-verified eligibility across Phase 10 courses/paths, Phase 11 assessments, and Phase 12 guided projects; zero-dependency pure-TypeScript A4 Landscape PDF 1.4 generator (`pdfGenerator.ts`) with embedded 29×29 vector QR matrix (`qrMatrix.ts`); public verification at `/certificates/verify/[verificationCode]`; and revocation support.

## Cross-Phase Integration

- **Phase 10 (`/api/pro/progress`):** Completing a PRO course lesson awards XP (`LESSON_COMPLETED`), updates daily streak, and evaluates achievements.
- **Phase 11 (`/api/practice/submit`, `/api/assessments/attempts/[attemptId]/submit`):** Submitting or passing coding challenges and passing assessments awards XP, updates daily streak, and evaluates achievements.
- **Navigation & Homepage:** Added `Projects` (`/projects`), `XP & Badges` (`/gamification`), and `Certificates` (`/certificates`) to `PublicHeader.tsx`, `PublicFooter.tsx`, `ProjectsSection.tsx` on `/`, and quick links on `ProDashboardClient.tsx`.

## Documentation Index

- [PROJECT_SYSTEM.md](./PROJECT_SYSTEM.md)
- [GAMIFICATION_SYSTEM.md](./GAMIFICATION_SYSTEM.md)
- [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md)
- [PHASE_12_TEST_REPORT.md](./PHASE_12_TEST_REPORT.md)
