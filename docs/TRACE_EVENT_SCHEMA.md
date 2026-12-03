# Trace Event Schema (`packages/shared/src/visualizer.ts`)

Normalized Zod contract shared between tracers, `/api/visualize`, and the Zustand playback store:

- **Event Types (`TraceEventTypeSchema`):** `line`, `scope_enter`, `scope_exit`, `variable_change`, `function_call`, `function_return`, `loop_iteration`, `exception`, `program_end`.
- **`TraceVariable`:** `{ name, value, type, scope, changed? }` (values truncated to `120` chars).
- **`StackFrame`:** `{ functionName, line, depth, parentFunction, args }`.
- **`TraceEvent`:** `{ index, line, eventType, scope, variables, callStack, output, returnValue?, error?, explanation? }`.
- **`VisualizeResponse`:** `{ language, status, events, totalEvents, truncated, stdout, stderr, executionTimeMs }`.
- **Caps:** Max `250` trace events per execution (`truncated: true` if exceeded), max `25 KB` source code, max `8 KB` captured output.
