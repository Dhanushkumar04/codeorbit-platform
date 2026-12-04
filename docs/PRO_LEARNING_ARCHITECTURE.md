# PRO Learning Architecture

## 1. Shared Domain Models (`packages/shared/src/pro.ts`)
- `LearningPath`, `LearningPathCourse`, `LearningPathCatalogItem`
- `Course`, `CourseModule`, `CourseLesson`, `CourseLessonSummary`, `CourseCatalogItem`
- `AccessLevel`: `'FREE' | 'PRO_PREVIEW' | 'PRO_DEMO_ACCESS' | 'PRO_LOCKED'`
- `EntitlementDecision`
- `CourseProgressRecord`, `LearningPathProgressSummary`
- Zod schemas: `ProPathsQuerySchema`, `ProCoursesQuerySchema`, `ProProgressMutationSchema`

## 2. Server-Side Repositories (`apps/web/src/lib/pro/`)
- `content/index.ts`: Filtering, searching, sorting, path-course sequencing, and `getAuthorizedLesson()` which redacts `lesson` (`null`) whenever `entitlement.allowed === false`.
- `entitlements.ts`: Centralized `evaluateCourseAccess`, `evaluateLessonAccess`, and `evaluateLearningPathAccess`.
- `progressStore.ts`: SQLite (`node:sqlite` `DatabaseSync` in `.data/pro_progress.db`, `:memory:` during tests) storing `pro_course_progress` and `pro_lesson_completions` with `UNIQUE(owner_token_hash, course_id, lesson_id)`.

## 3. Progress Calculation
- **Course Progress:** `Math.round((completedLessonIds.length / totalCourseLessons) * 100)`, clamped to `[0, 100]`. Duplicate completions are prevented via SQLite `INSERT OR IGNORE` and unique constraints.
- **Learning Path Progress:** Calculated from total completed lessons across all courses in the path divided by total implemented lessons across those courses.

## 4. Interactive Code Integration
- Python and JavaScript lessons execute through the existing `/api/execute` Judge0 endpoint (`executeCodeRequest`).
- SQL lessons execute through `/api/sql/execute` against the existing SQLite sample database.
- Non-executable examples render cleanly as static code blocks without fake Run buttons.
