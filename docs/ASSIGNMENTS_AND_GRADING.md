# Assignments & Grading (`apps/web/src/lib/institutions/assignmentService.ts`)

## Assignment Lifecycle
- Supports `TUTORIAL`, `COURSE`, `CHALLENGE`, `ASSESSMENT`, `PROJECT`, and `CUSTOM` assignment types across `DRAFT`, `PUBLISHED`, `CLOSED`, and `ARCHIVED` statuses.
- Validates referenced `PROJECT` IDs/slugs against `GUIDED_PROJECTS`.
- Draft assignments are hidden from students (`403 Forbidden`).

## Submissions & Grading
- Student identity is derived strictly from the authenticated session cookie.
- Supports versioned resubmissions (`version` increments) and due-date/late-submission policy checks.
- Educators/TAs/Admins grade submissions (`score <= maximumScore`, `feedback`, `GRADED` / `RETURNED`) with audit logging (`submission.graded`).
