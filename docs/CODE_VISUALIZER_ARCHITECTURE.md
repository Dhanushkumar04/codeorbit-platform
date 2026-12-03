# Code Visualizer Architecture (Phase 6)

CodeOrbit's Interactive Code Visualizer (`/visualizer`) provides genuine, execution-backed step-by-step tracing for **Python** and **JavaScript** without executing arbitrary user code in the Next.js server process.

## Architecture Flow
1. **Frontend (`apps/web/src/components/visualizer/*`):**
   - `VisualizerHeader`: 4-way Workspace Switcher (`Compiler`, `SQL`, `Web`, `Visualizer`), language selector (`python`, `javascript`), 10 beginner examples per language, Light/Dark theme toggle.
   - `VisualizerToolbar`: `Run / Trace`, `Play`/`Pause`, `Back`, `Step Over`, `Step Into`, `Step Out`, `Reset`, playback speed (`0.5x`–`4x`), and interactive timeline slider.
   - `VisualizerEditor`: Monaco Editor with active-line `deltaDecorations` highlighting and auto-reveal.
   - `VariableInspector`, `CallStackPanel`, Step Explanation card, and Program Output pane.
2. **Backend Tracing API (`POST /api/visualize`):**
   - Validates requests with `VisualizeRequestSchema` (Zod) and enforces per-IP rate limiting.
   - Delegates execution to Judge0 CE via `executeWithJudge0`:
     - **Python (`pythonTracer.ts`):** `sys.settrace` harness filtering `<user_code>` frames.
     - **JavaScript (`javascriptTracer.ts`):** `acorn` AST instrumentation executed in Judge0's isolated Node.js `22.08.0` runtime.
   - Enriches events with `changed` variable diffing and accurate explanations (`traceExplain.ts`), then validates every event against `TraceEventSchema`.
