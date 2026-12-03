# Execution Security Controls

1. **Zero Local Server Execution:** User-submitted code never executes inside the Next.js Node.js process (`child_process` is not used).
2. **External Sandbox Isolation:** Execution runs inside Judge0 CE's isolated container/sandbox environment (`ce.judge0.com` or private Judge0 instance).
3. **Server-Side Credentials:** `JUDGE0_API_URL`, `JUDGE0_AUTH_TOKEN`, and `JUDGE0_RAPIDAPI_KEY` are read exclusively on the server (`apps/web/src/lib/execution/judge0.ts`) and never exposed to client bundles.
4. **Input & Output Bounds:**
   - Source code capped at `100 KB`; `stdin` capped at `64 KB`.
   - `stdout`, `stderr`, and `compileOutput` truncated at `64 KB` (`truncated: true`).
   - Base64 transport encoding prevents JSON/UTF-8 injection issues.
5. **Resource & Abuse Limits:**
   - Default CPU limit: `5s`, wall-clock limit: `10s`, memory limit: `128 MB`.
   - Per-IP sliding-window rate limiter (`25 requests / 60s`) on `POST /api/execute`.
