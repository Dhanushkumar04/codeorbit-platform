import { TraceEvent, TraceVariable } from '@codeorbit/shared';

export function enrichTraceEvents(
  rawEvents: TraceEvent[],
  sourceCode: string
): TraceEvent[] {
  const lines = sourceCode.split(/\r?\n/);
  let prevMap = new Map<string, string>();

  return rawEvents.map((ev, idx) => {
    const nextMap = new Map<string, string>();
    const variables: TraceVariable[] = ev.variables.map((v) => {
      const key = `${v.scope}:${v.name}`;
      nextMap.set(key, v.value);
      const changed = idx > 0 && prevMap.get(key) !== v.value;
      return { ...v, changed };
    });

    const changedNames = variables.filter((v) => v.changed).map((v) => v.name);
    const sourceLine = lines[ev.line - 1]?.trim() || '';

    let explanation = '';
    if (ev.eventType === 'function_call') {
      explanation = `Entered function ${ev.scope}() at line ${ev.line}.`;
    } else if (ev.eventType === 'function_return') {
      explanation = `Function ${ev.scope}() returned ${ev.returnValue ?? 'None/undefined'}.`;
    } else if (ev.eventType === 'exception') {
      explanation = `Exception raised at line ${ev.line}: ${ev.error ?? 'Unknown error'}.`;
    } else if (ev.eventType === 'program_end') {
      explanation = 'Program execution finished.';
    } else if (ev.eventType === 'loop_iteration') {
      explanation =
        changedNames.length > 0
          ? `Loop iteration at line ${ev.line}; updated ${changedNames.join(', ')}.`
          : `Executing loop iteration at line ${ev.line}${sourceLine ? `: ${sourceLine}` : ''}.`;
    } else if (changedNames.length > 0) {
      explanation = `Executed line ${ev.line}; updated ${changedNames.join(', ')}.`;
    } else {
      explanation = sourceLine
        ? `Executed line ${ev.line}: ${sourceLine}`
        : `Executed line ${ev.line} in ${ev.scope}.`;
    }

    prevMap = nextMap;
    return {
      ...ev,
      index: idx,
      variables,
      explanation,
    };
  });
}

export function extractTracePayload(stdout: string): {
  events: TraceEvent[];
  truncated: boolean;
  userStdout: string;
} | null {
  const startMarker = '__CODEORBIT_TRACE_START__';
  const endMarker = '__CODEORBIT_TRACE_END__';
  const startIdx = stdout.indexOf(startMarker);
  const endIdx = stdout.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return null;
  }

  const jsonStr = stdout.slice(startIdx + startMarker.length, endIdx).trim();
  const parsed = JSON.parse(jsonStr) as {
    events: TraceEvent[];
    truncated: boolean;
    userStdout: string;
  };
  return parsed;
}
