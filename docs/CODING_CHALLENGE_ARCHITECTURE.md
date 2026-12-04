# Coding Challenge Architecture

## 1. Problem Schema (`packages/shared/src/practice.ts`)
- `CodingProblem`: `id`, `number`, `slug`, `title`, `statement`, `inputFormat`, `outputFormat`, `constraints`, `examples`, `difficulty`, `topics`, `estimatedMinutes`, `executionMode` (`STDIN_STDOUT` | `FUNCTION`), `functionSpec`, `supportedLanguages`, `starterCode`, `accessLevel`, `hints`, `editorial`, `editorialAccess`, `testCases`.
- `SanitizedProblemDetail`: Strips all `testCases` (returning only `visibleTestCount` and `hiddenTestCount`) and redacts `editorial` when `editorialAccess === 'PRO'` without active PRO entitlement.

## 2. Execution Contracts (`apps/web/src/lib/practice/harness.ts`)
- **`STDIN_STDOUT`**: Passes user source code and test stdin directly to Judge0 across all 10 supported languages (`python`, `c`, `cpp`, `java`, `javascript`, `typescript`, `go`, `rust`, `csharp`, `php`).
- **`FUNCTION`**: Safely serializes arguments as JSON via `stdin` and invokes the user function in a language-specific wrapper (`python`, `javascript`) without string-interpolating user input into code.

## 3. SQLite Persistence (`apps/web/src/lib/practice/practiceStore.ts`)
- `practice_submissions`: Indexed by `(owner_token_hash, created_at DESC)` and `(owner_token_hash, problem_id)`. Retention capped at 100 submissions per owner.
- `practice_bookmarks`: `UNIQUE(owner_token_hash, problem_id)`.
