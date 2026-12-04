# Assessment Architecture

## 1. Data & Persistence (`apps/web/src/lib/assessments/assessmentStore.ts`)
- `assessment_attempts`: Tracks `id`, `owner_token_hash`, `assessment_id`, `status` (`IN_PROGRESS` | `SUBMITTED` | `EXPIRED`), `started_at`, `deadline_at`, `submitted_at`, `score`, `max_score`, `percentage`, `passed`.
- `assessment_answers`: `UNIQUE(attempt_id, question_id)` with `FOREIGN KEY(attempt_id) REFERENCES assessment_attempts(id) ON DELETE CASCADE`.

## 2. Timing & Integrity
- Deadlines are computed server-side at attempt creation (`startedAt + durationMinutes * 60_000`).
- `getAttemptForOwner()` and `saveAttemptAnswer()` enforce `Date.now() <= deadline_at`; expired attempts are automatically finalized on the server.
- Submitted attempts are immutable (`409 Conflict` on mutation).
- Answer keys (`correctOptionId`) and `explanation` are stripped by `sanitizeQuestionsForAttempt()` and revealed only in `AssessmentResultDetail` after submission.
- Mixed assessments reuse `evaluateSubmission()` for live coding questions.
