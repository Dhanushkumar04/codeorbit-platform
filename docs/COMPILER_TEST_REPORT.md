# Compiler Test Report (Phase 2 — 10 Languages)

**Date:** 2026-12-03  
**Branch:** `feature/compiler-language-expansion`

## 1. Automated Unit, API & UI Tests (`npm test` via Vitest)
- `src/test/languages.test.ts` (4/4 passed): 10-language registry, Judge0 IDs & samples validation, unsupported language rejection, Zod request validation.
- `src/test/executeApi.test.ts` (4/4 passed): 400 validation errors, Python & Rust response mapping.
- `src/test/compilerUi.test.tsx` (4/4 passed): Workspace rendering, starter code reset, settings modal, Phase 2 `rust` initialization.
- **Total:** `3 test files`, `12 tests passed`.

## 2. Typecheck, Lint & Production Build
- `npm run typecheck` (`tsc --noEmit`): **Passed (0 errors)**
- `npm run lint` (`next lint`): **Passed (0 warnings, 0 errors)**
- `npm run build` (`next build`): **Passed**

## 3. Live End-to-End Execution Verification (`scripts/verify-live-console.ps1` + Judge0 CE)
| Scenario | Status | Time | Observed Output / Diagnostic |
|---|---|---|---|
| PHP Hello | `COMPLETED` | `10 ms` | `Hello, PHP!` |
| PHP Stdin | `COMPLETED` | `13 ms` | `Hello, Batman!` |
| TypeScript Hello | `COMPLETED` | `2249 ms` | `Hello, TypeScript!` |
| TypeScript Stdin (after `@types/node` fix) | `COMPLETED` | `1263 ms` | `Hello, CodeOrbit!` |
| TypeScript Compile Error | `COMPILATION_ERROR` | — | `error TS2322: Type '"not a number"' is not assignable to type 'number'.` |
| C# Hello | `COMPLETED` | `22 ms` | `Hello, C#!` |
| C# Stdin | `COMPLETED` | `26 ms` | `Hello, Batman!` |
| Go Hello | `COMPLETED` | `5 ms` | `Hello, Go!` |
| Go Stdin | `COMPLETED` | `3 ms` | `Hello, Gopher!` |
| Go Compile Error | `COMPILATION_ERROR` | — | `./main.go:2:15: undefined: undefined_var` |
| Rust Hello | `COMPLETED` | `3 ms` | `Hello, Rust!` |
| Rust Stdin | `COMPLETED` | `4 ms` | `Hello, Ferris!` |
| Rust Runtime Error | `RUNTIME_ERROR` | `3 ms` | `thread 'main' panicked at main.rs:1:13: boom` |
| Rust Compile Error | `COMPILATION_ERROR` | — | `error[E0308]: mismatched types` |
| Phase 1 Regression (Python, C, C++, Java, JS) | `COMPLETED` | `2–1371 ms` | All 5 passed (`Python OK`, `C OK`, `C++ OK`, `Java OK`, `JS OK`) |
