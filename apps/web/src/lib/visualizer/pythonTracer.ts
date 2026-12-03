import { MAX_TRACE_EVENTS, VisualizeResponse } from '@codeorbit/shared';
import { executeWithJudge0 } from '@/lib/execution/judge0';
import { enrichTraceEvents, extractTracePayload } from './traceExplain';

export function buildPythonTraceHarness(sourceCode: string): string {
  const codeLiteral = JSON.stringify(sourceCode);
  return `import sys, io, json

USER_CODE = ${codeLiteral}
MAX_EVENTS = ${MAX_TRACE_EVENTS}
_events = []
_truncated = False
_buf = io.StringIO()
_orig_stdout = sys.stdout

def _safe_repr(val):
    try:
        s = repr(val)
        return s[:120] + "..." if len(s) > 120 else s
    except Exception:
        return "<unprintable>"

def _is_user_var(name, val):
    if name.startswith("__") and name.endswith("__"):
        return False
    t = type(val).__name__
    if t in ("module", "function", "builtin_function_or_method", "type"):
        return False
    return True

def _collect_vars(frame):
    items = []
    scope_name = frame.f_code.co_name
    for k, v in list(frame.f_locals.items())[:25]:
        if _is_user_var(k, v):
            items.append({
                "name": str(k),
                "value": _safe_repr(v),
                "type": type(v).__name__,
                "scope": scope_name,
            })
    if scope_name != "<module>":
        for k, v in list(frame.f_globals.items())[:15]:
            if k not in frame.f_locals and _is_user_var(k, v):
                items.append({
                    "name": str(k),
                    "value": _safe_repr(v),
                    "type": type(v).__name__,
                    "scope": "<module>",
                })
    return items

def _build_stack(frame):
    frames = []
    cur = frame
    while cur is not None:
        if cur.f_code.co_filename == "<user_code>":
            fn = cur.f_code.co_name
            arg_count = cur.f_code.co_argcount
            arg_names = cur.f_code.co_varnames[:arg_count]
            args = {}
            for a in arg_names:
                if a in cur.f_locals:
                    args[a] = _safe_repr(cur.f_locals[a])
            frames.append({
                "functionName": fn,
                "line": cur.f_lineno,
                "args": args,
            })
        cur = cur.f_back
    frames.reverse()
    out = []
    for idx, f in enumerate(frames):
        out.append({
            "functionName": f["functionName"],
            "line": f["line"],
            "depth": idx,
            "parentFunction": frames[idx - 1]["functionName"] if idx > 0 else None,
            "args": f["args"],
        })
    return out

def _tracer(frame, event, arg):
    global _truncated
    if frame.f_code.co_filename != "<user_code>":
        return None
    if len(_events) >= MAX_EVENTS:
        _truncated = True
        sys.settrace(None)
        return None

    mapped = "line"
    ret_val = None
    err_msg = None
    if event == "call":
        if frame.f_code.co_name == "<module>":
            return _tracer
        mapped = "function_call"
    elif event == "return":
        if frame.f_code.co_name == "<module>":
            return _tracer
        mapped = "function_return"
        ret_val = _safe_repr(arg)
    elif event == "exception":
        mapped = "exception"
        err_msg = f"{arg[0].__name__}: {arg[1]}"
    elif event == "line":
        mapped = "line"
    else:
        return _tracer

    ev = {
        "index": len(_events),
        "line": frame.f_lineno,
        "eventType": mapped,
        "scope": frame.f_code.co_name,
        "variables": _collect_vars(frame),
        "callStack": _build_stack(frame),
        "output": _buf.getvalue()[:8192],
    }
    if ret_val is not None:
        ev["returnValue"] = ret_val
    if err_msg is not None:
        ev["error"] = err_msg
    _events.append(ev)
    return _tracer

_status = "COMPLETED"
try:
    _compiled = compile(USER_CODE, "<user_code>", "exec")
    sys.stdout = _buf
    _ns = {"__name__": "__main__"}
    sys.settrace(_tracer)
    exec(_compiled, _ns, _ns)
except SyntaxError as se:
    _status = "SYNTAX_ERROR"
    _events.append({
        "index": len(_events),
        "line": se.lineno or 1,
        "eventType": "exception",
        "scope": "<module>",
        "variables": [],
        "callStack": [],
        "output": _buf.getvalue()[:8192],
        "error": f"SyntaxError: {se.msg}",
    })
except Exception as ex:
    _status = "RUNTIME_ERROR"
finally:
    sys.settrace(None)
    sys.stdout = _orig_stdout
    if len(_events) < MAX_EVENTS:
        last_vars = _events[-1]["variables"] if _events else []
        last_line = _events[-1]["line"] if _events else 1
        _events.append({
            "index": len(_events),
            "line": last_line,
            "eventType": "program_end",
            "scope": "<module>",
            "variables": last_vars,
            "callStack": [],
            "output": _buf.getvalue()[:8192],
        })

print("__CODEORBIT_TRACE_START__")
print(json.dumps({
    "status": _status,
    "events": _events,
    "truncated": _truncated,
    "userStdout": _buf.getvalue()[:8192],
}))
print("__CODEORBIT_TRACE_END__")
`;
}

export async function tracePython(
  sourceCode: string,
  stdin: string,
  signal?: AbortSignal
): Promise<VisualizeResponse> {
  const harness = buildPythonTraceHarness(sourceCode);
  const execRes = await executeWithJudge0(
    { language: 'python', sourceCode: harness, stdin },
    signal
  );

  if (execRes.status === 'TIMEOUT') {
    return {
      language: 'python',
      status: 'TIMEOUT',
      events: [],
      totalEvents: 0,
      truncated: false,
      stdout: '',
      stderr: 'Execution timed out.',
      executionTimeMs: execRes.executionTimeMs,
    };
  }

  const extracted = extractTracePayload(execRes.stdout) as
    | (ReturnType<typeof extractTracePayload> & { status?: string })
    | null;

  if (!extracted) {
    return {
      language: 'python',
      status: 'INTERNAL_ERROR',
      events: [],
      totalEvents: 0,
      truncated: false,
      stdout: execRes.stdout,
      stderr: execRes.stderr || 'Failed to parse Python execution trace.',
      executionTimeMs: execRes.executionTimeMs,
    };
  }

  const enriched = enrichTraceEvents(extracted.events, sourceCode);
  const status =
    extracted.status === 'SYNTAX_ERROR'
      ? 'SYNTAX_ERROR'
      : extracted.status === 'RUNTIME_ERROR'
        ? 'RUNTIME_ERROR'
        : 'COMPLETED';

  return {
    language: 'python',
    status,
    events: enriched,
    totalEvents: enriched.length,
    truncated: extracted.truncated,
    stdout: extracted.userStdout,
    stderr: execRes.stderr,
    executionTimeMs: execRes.executionTimeMs,
  };
}
