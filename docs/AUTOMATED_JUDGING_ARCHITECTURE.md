# Automated Judging Architecture

## 1. Judge0 Evaluation Workflow (`apps/web/src/lib/practice/judge.ts`)
1. Request validated with `PracticeSubmitSchema` (100KB code cap) and rate-limited per IP and per owner.
2. Problem access verified server-side via `evaluateProblemAccess()`.
3. Test case 1 runs first so `COMPILATION_ERROR` fails fast without consuming extra Judge0 quota.
4. Remaining test cases (capped at `MAX_TEST_CASES_PER_SUBMISSION = 10`) run with bounded concurrency (`JUDGE_CONCURRENCY_LIMIT = 3`).
5. Judge0 status IDs are normalized into `NormalizedVerdict`: `ACCEPTED`, `WRONG_ANSWER`, `COMPILATION_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT_EXCEEDED`, `MEMORY_LIMIT_EXCEEDED`, `INTERNAL_ERROR`.

## 2. Output Normalization
- `TRIM_TRAILING` (default): Normalizes CRLF -> LF and trims trailing whitespace per line while preserving case sensitivity.
- `EXACT`: Byte-for-byte comparison.
- `NUMERIC_TOLERANCE`: Floating-point comparison within `1e-6` tolerance.

## 3. Hidden Test Protection
- Hidden test inputs (`isHidden: true`) and expected outputs are never included in catalog responses, problem detail responses, RSC props, or `SanitizedTestCaseResult[]`.
