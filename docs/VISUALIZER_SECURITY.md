# Visualizer Security Controls

1. **Isolated Execution:** Both Python and JavaScript traces execute inside Judge0 CE's isolated sandboxes—never inside the Next.js server process.
2. **Input & Payload Bounds:** `language` restricted to `python | javascript`, `sourceCode` capped at `25 KB`, `stdin` capped at `10 KB`.
3. **Trace & Output Bounds:** `MAX_TRACE_EVENTS = 250` stops runaway loops from generating unbounded JSON; `repr`/`JSON.stringify` variable previews capped at `120` chars; `output` capped at `8 KB`.
4. **Schema Validation & Rate Limiting:** Per-IP rate limiting (`25 req / 60s`) on `POST /api/visualize`; every returned event is validated against `TraceEventSchema` before serialization.
5. **Credential Isolation:** Judge0 provider URLs and optional tokens remain strictly server-side.
