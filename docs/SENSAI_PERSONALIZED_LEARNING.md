# SensAI — Personalized Learning Intelligence

## Routes & APIs

- **Pages:** `/sensai`, `/sensai/assessment`, `/sensai/roadmap`, `/sensai/insights`, `/sensai/recommendations`
- **APIs:** `/api/sensai/profile`, `/api/sensai/skills`, `/api/sensai/recommendations`, `/api/sensai/assessment/start`, `/api/sensai/assessment/submit`, `/api/sensai/assessment/history`, `/api/sensai/roadmaps`, `/api/sensai/roadmaps/[id]`, `/api/sensai/insights`

## Deterministic Skill Analysis (`sensaiService.ts`)

- Reads verified learner records from `phase12.db` (`user_xp_transactions`, `user_streaks`, `project_user_progress`) and `phase13.db` (`sensai_assessments`).
- Evaluates 16 taxonomy skills across 6 categories (`Programming Fundamentals`, `Data Structures`, `Algorithms`, `Database`, `Web Development`, `Software Engineering`).
- Assigns confidence (`LOW` < 2 evidence, `MEDIUM` 2–4, `HIGH` >= 5) and status (`NOT_STARTED`, `BEGINNER`, `DEVELOPING`, `PROFICIENT`, `STRONG`).
- Diagnostic assessments are scored strictly server-side (`SENSAI_ASSESSMENT_BANK` answer keys never sent to client) with explicit non-accreditation disclaimer.
- Roadmaps are persisted with version history (`version` increments per goal) in `sensai_roadmaps`.
- When no AI provider is configured, `getSensaiInsights()` returns deterministic progress summaries without fabricating AI text.
