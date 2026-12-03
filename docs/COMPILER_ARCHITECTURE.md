# Compiler Architecture (Phase 1 — Simplified Web-First)

CodeOrbit's Programming Console uses a **Next.js App Router** frontend paired with a **server-side execution proxy** (`/api/execute`) that delegates arbitrary code compilation and execution to an isolated external execution provider (**Judge0 CE**, `https://ce.judge0.com` by default).

## Architecture Flow
1. **Frontend (`apps/web/src/components/compiler/*`):**
   - `CompilerWorkspace` coordinates the split-pane layout (horizontal/vertical, fullscreen, tabs: `Output`, `Errors`, `Input (stdin)`, `Details`).
   - `CodeEditor` wraps `@monaco-editor/react` with syntax highlighting, Ctrl+Enter run shortcut, theme (`vs-dark` / `light`), font size, tab size, word wrap, and minimap controls.
   - `useCompilerStore` (Zustand + `localStorage` persistence for editor preferences) manages per-language code buffers, stdin, execution state, and `AbortController` cancellation (`Stop`).
2. **Shared Registry & Contracts (`packages/shared/src/*`):**
   - `LANGUAGE_REGISTRY` defines 10 verified languages (`python`, `c`, `cpp`, `java`, `javascript`, `php`, `typescript`, `csharp`, `go`, `rust`) with runtime versions, Judge0 language IDs, starter templates, sample programs, and resource limits.
   - `ExecuteRequestSchema` and `ExecuteResponseSchema` (Zod) enforce strict boundary validation.
3. **Server-Side Execution Route (`apps/web/src/app/api/execute/route.ts`):**
   - Enforces per-IP sliding-window rate limiting (`25 req/min`).
   - Validates payloads with Zod and rejects disabled/unsupported languages.
   - Calls `executeWithJudge0()` (`apps/web/src/lib/execution/judge0.ts`) using `base64_encoded=true` and optional server-only auth headers (`JUDGE0_AUTH_TOKEN`, `JUDGE0_RAPIDAPI_KEY`).
