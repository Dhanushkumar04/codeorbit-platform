# CodeOrbit — Programming Education Platform

Independent Programiz-inspired programming education platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Monaco Editor**.

## Current Milestone: Phase 1 — Online Programming Console
- **Supported Languages:** Python (`3.12.5`), C (`GCC 14.1.0`), C++ (`G++ 14.1.0`), Java (`OpenJDK 13.0.1`), JavaScript (`Node.js 22.08.0`).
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
