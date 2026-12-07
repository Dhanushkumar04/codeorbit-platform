# AI Lab — AI-Powered Coding Workspace

## Routes & APIs

- **Pages:** `/ai-lab`, `/ai-lab/history`, `/ai-lab/[sessionId]`
- **APIs:** `GET / POST /api/ai-lab/sessions`, `GET / PATCH / DELETE /api/ai-lab/sessions/[id]`, `POST /api/ai-lab/action`

## Supported Actions (`AI_LAB_PROMPT_VERSION = 1.0.0`)

1. `generate` — Generate Code
2. `explain` — Explain Code
3. `debug` — Debug Code
4. `refactor` — Refactor Code
5. `optimize` — Optimize Code
6. `tests` — Generate Tests
7. `convert` — Convert Language
8. `docs` — Generate Docs
9. `review` — Code Review
10. `fix_error` — Fix Compiler Error

## Diff Approval & Safe Execution

- Reuses `@monaco-editor/react` (`Editor` and `DiffEditor`).
- Code-producing actions return structured JSON (`{ explanation, proposedCode }`) validated by Zod; user code is **never** overwritten until the user clicks **Accept Changes** (or can click **Reject**).
- Code execution requires explicit user action via **Run Code**, delegating to the existing `/api/execute` (Judge0) endpoint.
