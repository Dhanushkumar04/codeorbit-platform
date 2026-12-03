// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import {
  MAX_VISUALIZER_SOURCE_BYTES,
  VISUALIZER_EXAMPLES,
  VisualizeRequestSchema,
} from '@codeorbit/shared';
import { buildPythonTraceHarness } from '@/lib/visualizer/pythonTracer';
import { instrumentJavaScript } from '@/lib/visualizer/javascriptTracer';
import { enrichTraceEvents, extractTracePayload } from '@/lib/visualizer/traceExplain';
import { POST as visualizeRoute } from '@/app/api/visualize/route';

describe('Visualizer Tracers & Security', () => {
  it('provides 10 beginner examples for both Python and JavaScript', () => {
    expect(VISUALIZER_EXAMPLES.python).toHaveLength(10);
    expect(VISUALIZER_EXAMPLES.javascript).toHaveLength(10);
  });

  it('validates VisualizeRequestSchema and rejects unsupported languages & oversized source', () => {
    expect(
      VisualizeRequestSchema.safeParse({
        language: 'python',
        sourceCode: 'x = 1',
      }).success
    ).toBe(true);

    expect(
      VisualizeRequestSchema.safeParse({
        language: 'rust',
        sourceCode: 'fn main() {}',
      }).success
    ).toBe(false);

    expect(
      VisualizeRequestSchema.safeParse({
        language: 'javascript',
        sourceCode: 'a'.repeat(MAX_VISUALIZER_SOURCE_BYTES + 1),
      }).success
    ).toBe(false);
  });

  it('instruments and executes JavaScript AST locally in isolation to verify trace events', () => {
    const code = VISUALIZER_EXAMPLES.javascript[6].code; // factorial(4)
    const { instrumented, syntaxError } = instrumentJavaScript(code);
    expect(syntaxError).toBeUndefined();
    expect(instrumented).toContain('__enter("factorial"');

    // Run instrumented JS and capture stdout markers
    let captured = '';
    const wrapped = instrumented.replaceAll('__origLog(', 'captureLog(');
    const fn = new Function('captureLog', wrapped);
    fn((msg: string) => {
      captured += msg + '\n';
    });

    const extracted = extractTracePayload(captured);
    expect(extracted).not.toBeNull();
    expect(extracted!.userStdout.trim()).toBe('4! = 24');
    expect(extracted!.events.some((e) => e.eventType === 'function_call')).toBe(true);
    expect(extracted!.events.some((e) => e.eventType === 'function_return')).toBe(true);
    expect(extracted!.events.some((e) => e.eventType === 'program_end')).toBe(true);
  });

  it('reports JavaScript syntax errors cleanly without throwing', () => {
    const res = instrumentJavaScript('const x = ;');
    expect(res.syntaxError).toBeDefined();
    expect(res.syntaxError?.line).toBe(1);
  });

  it('builds Python sys.settrace harness with MAX_EVENTS cap', () => {
    const harness = buildPythonTraceHarness('x = 5\nprint(x)');
    expect(harness).toContain('sys.settrace(_tracer)');
    expect(harness).toContain('MAX_EVENTS = 250');
  });

  it('marks changed variables in enrichTraceEvents', () => {
    const events = enrichTraceEvents(
      [
        {
          index: 0,
          line: 1,
          eventType: 'line',
          scope: '<module>',
          variables: [{ name: 'x', value: '10', type: 'int', scope: '<module>' }],
          callStack: [],
          output: '',
        },
        {
          index: 1,
          line: 2,
          eventType: 'line',
          scope: '<module>',
          variables: [{ name: 'x', value: '20', type: 'int', scope: '<module>' }],
          callStack: [],
          output: '',
        },
      ],
      'x = 10\nx = 20'
    );
    expect(events[0].variables[0].changed).toBe(false);
    expect(events[1].variables[0].changed).toBe(true);
    expect(events[1].explanation).toContain('updated x');
  });

  it('rejects invalid payloads on POST /api/visualize', async () => {
    const badLang = await visualizeRoute(
      new NextRequest('http://localhost/api/visualize', {
        method: 'POST',
        body: JSON.stringify({ language: 'cpp', sourceCode: 'int main(){}' }),
      })
    );
    expect(badLang.status).toBe(400);

    const emptyCode = await visualizeRoute(
      new NextRequest('http://localhost/api/visualize', {
        method: 'POST',
        body: JSON.stringify({ language: 'python', sourceCode: '' }),
      })
    );
    expect(emptyCode.status).toBe(400);
  });
});
