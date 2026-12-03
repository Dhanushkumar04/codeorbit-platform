# Development Log (CodeOrbit)

## 2026-12-03 — Phase 0: Reverse Engineering Analysis (REA)
- Researched `https://www.programiz.com/`, `https://programiz.pro/`, and `https://cdn.mk.programiz.pro/faq`.
- Produced 18 Phase 0 research, inventory, entitlement, architecture, database, API, security, and roadmap documents in `docs/`.

## 2026-12-03 — Phase 1: Online Programming Console (`feature/online-programming-console`)
- Adapted execution architecture to web-first **Next.js + Monaco Editor + Judge0 CE** (no Docker/WSL/pnpm required).
- Created `packages/shared` (5-language registry, sample programs, Zod schemas).
- Created `apps/web` with modular compiler UI components, Zustand store, `/compiler/[language]` routes, and server-side `/api/execute` + `/api/languages` routes with rate limiting and output truncation.
- Verified with `tsc --noEmit`, `eslint`, `next build`, 9 Vitest unit/API/UI tests, and 8 live Judge0 CE execution scenarios across Python, C, C++, Java, and JavaScript.

## 2026-12-03 — Phase 2: Additional Programming Languages (`feature/compiler-language-expansion`)
- Verified Judge0 CE IDs and added **PHP (8.3.11, ID 98)**, **TypeScript (5.6.2, ID 101)**, **C# (Mono 6.6.0.161, ID 51)**, **Go (1.23.5, ID 107)**, and **Rust (1.85.0, ID 108)** to `@codeorbit/shared` and Zustand store.
- Fixed TypeScript `stdin` sample (`declare function require`) after live test revealed Judge0 `tsc` lacks `@types/node`.
- Verified with `tsc --noEmit`, `eslint`, `next build`, 12 Vitest tests, and 19 live Judge0 CE execution scenarios across all 10 languages.

## 2026-12-03 — Phase 3: SQL Online IDE (`feature/sql-online-ide`)
- Built 3-pane SQL Online IDE at `/sql` using Node.js 22 `node:sqlite` (`DatabaseSync(':memory:')`) with per-session cookie isolation.
- Seeded 5-table educational database (`departments`, `employees`, `customers`, `products`, `orders`) and 10 ready-to-run `SQL_EXAMPLES`.
- Added `/api/sql/schema`, `/api/sql/execute`, and `/api/sql/reset` with SQL safety rules, statement splitting, row capping, and rate limiting.
- Verified with `tsc --noEmit`, `eslint`, `next build`, and 21/21 Vitest tests (including 7 real SQLite integration tests).

## 2026-12-03 — Phase 4: HTML/CSS/JavaScript Live Playground (`feature/html-css-js-playground`)
- Built `/playground/web` with 3-tab Monaco Editor (`HTML`, `CSS`, `JavaScript`), 8 working starter templates, Desktop/Tablet/Mobile responsive preview, fullscreen mode, `index.html` download, and `localStorage` persistence.
- Implemented `sandbox="allow-scripts"` iframe isolation with `</script>`/`</style>` escaping and Zod-validated `postMessage` console/error capture.
- Added 3-way workspace navigation (`Compiler` ↔ `SQL IDE` ↔ `Web Playground`).
- Verified with `tsc --noEmit`, `eslint`, `next build`, 27/27 Vitest tests, and live browser E2E testing on `http://localhost:3000/playground/web`.

## 2026-12-03 — Phase 5: Multi-File Playground & Code Sharing (`feature/multi-file-playground`)
- Upgraded `/playground/web` with nested `FileExplorer`, multi-tab `MultiFileEditorPane`, `buildMultiFilePreviewDocument` (resolving local CSS, JS, and `.json`/`.txt` virtual `fetch`), 5 multi-file starter templates, and `JSZip` import/export.
- Added SQLite-backed project persistence (`/api/projects`, `/api/projects/[id]`) with owner-token SHA-256 access control, `PUBLIC_READONLY`/`PRIVATE` visibility, and shareable `/playground/web/project/[projectId]` route.
- Verified with `tsc --noEmit`, `eslint`, `next build`, and 29/29 Vitest tests (including real SQLite project API & ZIP security tests).

## 2026-12-03 — Phase 6: Interactive Code Visualizer (`feature/code-visualizer`)
- Built `/visualizer` with Monaco active-line highlighting, Play/Pause, Back, Step Over, Step Into, Step Out, Reset, Speed (`0.5x`–`4x`), Timeline slider, Variable Inspector, Call Stack, Step Explanation, and Program Output.
- Implemented genuine Python (`sys.settrace`) and JavaScript (`acorn` AST instrumentation) tracers via Judge0 CE (`/api/visualize`), plus 10 beginner examples for each language.
- Verified with `tsc --noEmit`, `eslint`, `next build`, 38/38 Vitest tests, and live browser E2E testing on `http://localhost:3000/visualizer` for both Python (20 steps) and JavaScript (15 steps).

## 2026-12-03 — Phase 7: Public Homepage & Core Navigation (`feature/public-homepage`)
- Built responsive public homepage at `/` (`PublicHeader`, `HeroSection`, `ToolsShowcase`, `LanguagesSection`, `BenefitsAndSteps`, `GettingStartedExample`, `PublicFooter`) with SEO/OpenGraph/Twitter metadata and `prefers-reduced-motion` support.
- Added Home links on all 4 tool headers and `@custom-variant dark` in `globals.css` for Tailwind v4 theme toggling.
- Verified with `tsc --noEmit`, `eslint`, `next build`, 41/41 Vitest tests, and live browser E2E testing at `1440x900` and `375x812`.

## 2026-12-03 — Phase 8: Programming Tutorial & Learning Platform (`feature/tutorial-platform`)
- Built `/learn`, `/learn/[language]`, and `/learn/[language]/[slug]` with 62 complete lessons (`Python` 25, `C` 9, `C++` 9, `Java` 9, `JavaScript` 10).
- Added live tutorial search, chapter accordion + mobile drawer, on-page TOC, `localStorage` progress tracking (`useLearningProgressStore`), runnable examples via `/api/execute`, and `Visualize Execution` handoff to `/visualizer` for Python & JS.
- Updated homepage `Learning` nav link and added `LearningSection` to `/`.
- Verified with `tsc --noEmit`, `eslint`, `next build`, 48/48 Vitest tests, and live browser E2E execution across all 5 languages.

## Phase 9 — Programming Reference Documentation Platform
- Added `ReferenceEntrySchema`, `ReferenceLanguageOverview`, and `ReferenceSearchResult` in `packages/shared/src/references.ts`.
- Authored 125 verified reference entries across Python (`35`), JavaScript (`30`), C (`20`), C++ (`20`), and Java (`20`) in `apps/web/src/lib/references/content/`.
- Built `/reference`, `/reference/[language]`, and `/reference/[language]/[slug]` routes with global/scoped search, categorized sidebar, syntax/parameters/return-value tables, `InteractiveLessonExample` execution, related references, related tutorials, and official documentation links.
- Integrated `Reference` navigation into `PublicHeader.tsx`, `PublicFooter.tsx`, `LearnDashboard.tsx`, and `ReferenceSection.tsx` on `/`.
- Verified with `tsc --noEmit`, `eslint`, `next build` (147 static pages), 55/55 Vitest tests across 14 test files, and live browser E2E execution across all 5 languages.
