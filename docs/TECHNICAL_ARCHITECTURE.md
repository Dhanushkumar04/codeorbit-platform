# Technical Architecture (CodeOrbit)

## 1. System Overview & Monorepo Structure
CodeOrbit uses a modular **TypeScript monorepo** (`pnpm` workspaces) separating the Next.js web application, isolated execution worker service, and shared packages:

```text
CodeOrbit/
├── apps/
│   ├── web/                  # Next.js (App Router) + React + TypeScript + Tailwind + Monaco
│   ├── execution-worker/     # Isolated Node/Fastify job worker + Docker/sandbox adapters
│   └── desktop/ (optional)   # Electron or Tauri desktop shell wrapping web + local worker
├── packages/
│   ├── database/             # Prisma schema, migrations, seed scripts
│   ├── shared/               # Zod schemas, EntitlementService, types, APP_CONFIG
│   ├── compiler-adapters/    # Per-language execution & visualizer tracer adapters
│   └── ui/                   # Reusable accessible design system components
├── docs/                     # REA research, architecture, matrices, roadmap
└── tests/                    # Vitest unit/integration + Playwright E2E + security tests
```

> **Web vs. Desktop Delivery Note:** The primary codebase is a full-stack Next.js + PostgreSQL + Execution Worker platform. Because the user also requested desktop-app usability, the architecture supports an optional **Electron/Tauri desktop shell** (`apps/desktop`) that bundles the Next.js UI with a local containerized/sandboxed execution worker—requiring zero duplication of business logic.

---

## 2. Core Architectural Layers

1. **Frontend (`apps/web`):**
   - Next.js App Router (SSR/SSG for SEO-friendly tutorials/references/catalog, CSR for interactive IDEs).
   - **Monaco Editor** for single-file compilers, multi-file Playground, split-screen lessons, and challenges.
   - **Zustand** for editor tabs, file tree, and visualizer step-playback state.
   - **Sandboxed Iframes** (`sandbox="allow-scripts"`) for HTML/CSS/JS/React live preview + `postMessage` console bridge.
   - **Client-side SQLite/WASM** or **Isolated SQL Sandbox** for SQL 3-pane IDE with pre-seeded `Customers`, `Orders`, `Shippings` tables.

2. **Backend API (`apps/web/app/api/*`):**
   - REST endpoints validated with **Zod** schemas.
   - **Auth:** Auth.js (NextAuth) or Lucia/JWT with Argon2id password hashing, HTTP-only secure cookies, CSRF protection, and RBAC (`USER`, `ADMIN`, plus org-scoped `ORG_ADMIN`, `INSTRUCTOR`, `STUDENT`).
   - **EntitlementService (`packages/shared`):** Centralized server-side policy engine checking `FREE`, `FREE_TRIAL`, `PRO`, and `INSTITUTION` permissions on every protected route.
   - **AI Service (`/api/ai/assist`):** Server-side LLM provider integration (keys never exposed to client), per-user daily quota enforcement via `ai_usage`, and prompt-guardrails so sensAI gives hints rather than full challenge solutions.

3. **Isolated Execution Worker (`apps/execution-worker`):**
   - Runs as a **separate service** (never executes user code inside the Next.js server process).
   - Each job runs in an ephemeral container/sandbox (`--network=none`, `--read-only`, CPU/memory/PID/time limits, non-root user, `/tmp` cleanup).
   - **Language Rollout Strategy:**
     - **Wave 1 (Core):** Python 3.12 (with `sys.settrace` visualizer + REPL), JavaScript/Node.js, TypeScript, HTML/CSS/React (browser sandbox), SQL (isolated SQLite/Postgres schema).
     - **Wave 2 (Compiled Systems):** C (GCC + GDB/MI or tracer), C++, Java, Go, Rust.
     - **Wave 3 (Extended):** C#, PHP, Kotlin, Swift, Ruby, R, Scala, Dart.
   - Any language without a verified live adapter is marked `Coming Soon / Unavailable` in the registry—never faked.

4. **Code Visualizer Engine (`packages/compiler-adapters/tracer`):**
   - Executes real code inside the isolated worker with an instrumented tracer:
     - **Python:** `sys.settrace` / `bdb` capturing line number, event (`line`, `call`, `return`, `exception`), serialized locals/globals, heap objects, stdout delta, and stdin pause/resume points.
     - **JavaScript:** Instrumented AST / Node Inspector protocol trace.
     - **C / Java / SQL / DSA:** Structured step-trace adapters (documented clearly per supported construct).
