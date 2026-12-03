# Compiler Test Report (Phase 1)

**Date:** 2026-12-03  
**Branch:** `feature/online-programming-console`

## 1. Automated Unit, API & UI Tests (`npm test` via Vitest)
- `src/test/languages.test.ts` (3/3 passed): 5-language registry, unsupported language rejection, Zod request validation.
- `src/test/executeApi.test.ts` (3/3 passed): 400 validation errors, mocked Judge0 base64 decode & response mapping.
- `src/test/compilerUi.test.tsx` (3/3 passed): Workspace rendering, starter code reset, settings modal.
- **Total:** `3 test files`, `9 tests passed`.

## 2. Typecheck, Lint & Production Build
- `npm run typecheck` (`tsc --noEmit`): **Passed (0 errors)**
- `npm run lint` (`next lint`): **Passed (0 warnings, 0 errors)**
- `npm run build` (`next build`): **Passed**

## 3. Live End-to-End Execution Verification (`scripts/verify-live-console.ps1` against `http://localhost:3100/api/execute` -> `https://ce.judge0.com`)
| Scenario | Status | Time | Observed Output / Diagnostic |
|---|---|---|---|
| Python Hello | `COMPLETED` | `2163 ms` | `Hello, Python!` |
| Python Stdin (`Batman`) | `COMPLETED` | `1702 ms` | `Hello, Batman` |
| C Compile + Run | `COMPLETED` | `3 ms` | `Hello, C!` |
| C++ Compile + Run | `COMPLETED` | `5 ms` | `Hello, C++!` |
| Java Compile + Run | `COMPLETED` | `75 ms` | `Hello, Java!` |
| JavaScript Run | `COMPLETED` | `1559 ms` | `Hello, JS!` |
| C Compilation Error | `COMPILATION_ERROR` | — | `main.c:1:14: error: 'broken_syntax' undeclared...` |
| Python Runtime Error | `RUNTIME_ERROR` | `2184 ms` | `ZeroDivisionError: division by zero` |
