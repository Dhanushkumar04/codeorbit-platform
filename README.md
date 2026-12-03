# CodeOrbit — Programming Education Platform

Independent Programiz-inspired programming education platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Monaco Editor**.

## Current Milestone: Phase 9 — Programming Reference + Public Homepage + Tutorial Platform + 4 Coding Workspaces
- **Programming Reference (`/reference`, `/reference/[language]/[slug]`):** 125 searchable reference entries across Python (`35`), JavaScript (`30`), C (`20`), C++ (`20`), and Java (`20`) with syntax, parameter tables, return values, runnable Judge0 examples, Visualizer handoff (Python/JS), and tutorial cross-links.
- **Public Homepage (`/`):** Responsive landing page, sticky header with mobile drawer, Light/Dark theme toggle, 5 tool showcase cards, 5 tutorial tracks, 5 reference cards, 10-language compiler directory, and SEO metadata.
- **Tutorial Platform (`/learn`, `/learn/[language]/[slug]`):** 62 lessons across Python (`25`), C (`9`), C++ (`9`), Java (`9`), and JavaScript (`10`) with live search, local progress tracking, runnable examples, and Visualizer handoff.
- **Programming Console (`/compiler/[language]`):** Python (`3.12.5`), C (`GCC 14.1.0`), C++ (`G++ 14.1.0`), Java (`OpenJDK 13.0.1`), JavaScript (`Node.js 22.08.0`), PHP (`8.3.11`), TypeScript (`5.6.2`), C# (`Mono 6.6.0.161`), Go (`1.23.5`), Rust (`1.85.0`).
- **SQL Online IDE (`/sql`):** 3-pane SQLite 3 workspace with Database Explorer, 5-table sample DB, Monaco SQL autocomplete, multi-statement execution, and per-session isolation.
- **Multi-File Web Playground (`/playground/web` & `/playground/web/project/[id]`):** Nested file explorer, multi-tab Monaco editor, 5 multi-file templates, ZIP import/export, SQLite project persistence, shareable read-only/private URLs, `sandbox="allow-scripts"` preview, and validated `postMessage` console.
- **Code Visualizer (`/visualizer`):** Step-by-step Python (`sys.settrace`) and JavaScript (`acorn` AST) execution visualizer with Play/Pause, Step Over/Into/Out/Back, Variable Inspector, Call Stack, Timeline, and 10+10 beginner examples.
- **Execution Engine:** Server-side proxy (`POST /api/execute`) backed by isolated Judge0 CE sandboxes (`https://ce.judge0.com` by default).
- **Features:** Monaco Editor, Light/Dark theme, font size/tab/word-wrap/minimap settings, sample programs, custom `stdin`, `stdout`/`stderr`/compiler diagnostics, execution time & memory, Stop/Reset/Copy/Download, horizontal/vertical split, and fullscreen mode.

## Quick Start
```powershell
npm install
npm run dev
```
Open `http://localhost:3000` (redirects to `/compiler/python`).

## Scripts
- `npm run dev` — Start Next.js dev server
- `npm run build` — Production build
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint check
- `npm test` — Vitest unit, API & UI tests

See `docs/` for Phase 0 REA research and Phase 1 compiler documentation.
