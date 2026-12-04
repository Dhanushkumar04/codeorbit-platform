# Gamification System (XP, Levels, Streaks & Achievements)

## XP Ledger (`apps/web/src/lib/gamification/xpAndLevels.ts` & `service.ts`)

- All XP awards are server-authoritative and stored in `user_xp_transactions` in `phase12.db`.
- Each transaction uses a unique key `(owner_token, source_type, source_id)` so repeated triggers (re-completing a lesson, re-submitting a solved problem, re-starting a project) are strictly idempotent.
- **Central `XP_REWARDS`:**
  - `LESSON_COMPLETED`: 15 XP
  - `CHALLENGE_ATTEMPTED`: 5 XP
  - `CHALLENGE_SOLVED`: 25 XP
  - `ASSESSMENT_PASSED`: 40 XP
  - `PROJECT_STARTED`: 10 XP
  - `MILESTONE_COMPLETED`: 20 XP
  - `PROJECT_COMPLETED`: 60 XP

## Level Progression Formula

- `xpThresholdForLevel(L) = 25 * (L - 1) * (L + 2)`
  - Level 1: 0 XP
  - Level 2: 100 XP
  - Level 3: 250 XP
  - Level 4: 450 XP
  - Level 5: 700 XP
  - Level 6: 1000 XP
- `computeLevelProgress(totalXp)` computes `level`, `currentLevelXp`, `nextLevelXp`, `xpIntoLevel`, `xpNeededForNextLevel`, and `progressPercentage`.

## Daily Streaks (`apps/web/src/lib/gamification/streaks.ts`)

- `recordLearningActivity(ownerToken, { timezone, now })` resolves the learner's calendar date using `Intl.DateTimeFormat('en-CA', { timeZone })` with safe fallback to `UTC` if an invalid IANA timezone is supplied.
- Consecutive calendar days increment `currentStreak` and update `longestStreak`; same-day activities are idempotent; gaps > 1 day reset `currentStreak` to `1`.

## Achievements (`apps/web/src/lib/gamification/achievements.ts`)

- 22 original achievements across Getting Started, Consistency (3/7/14/30-day streaks), Programming, Problem Solving, Projects, and Assessments.
- `evaluateAndUnlockAchievements(ownerToken)` inspects persisted SQLite progress across Phases 10, 11, and 12, unlocks newly qualified achievements in `user_achievements`, and awards each achievement's bonus XP idempotently.

## UI & API Routes

- **Page:** `/gamification` (`GamificationDashboardClient.tsx`)
- **API Routes:**
  - `GET /api/gamification/profile`
  - `GET /api/gamification/xp-history`
  - `GET /api/gamification/streak`
  - `GET /api/achievements`
