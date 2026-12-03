import { NextRequest, NextResponse } from 'next/server';
import {
  TraceEventSchema,
  VisualizeRequestSchema,
} from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import { tracePython } from '@/lib/visualizer/pythonTracer';
import { traceJavaScript } from '@/lib/visualizer/javascriptTracer';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  const rate = checkRateLimit(`visualize:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before tracing again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = VisualizeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid visualize request.',
      },
      { status: 400 }
    );
  }

  try {
    const result =
      parsed.data.language === 'python'
        ? await tracePython(parsed.data.sourceCode, parsed.data.stdin, req.signal)
        : await traceJavaScript(parsed.data.sourceCode, parsed.data.stdin, req.signal);

    // Validate trace events against schema before returning to client
    const validEvents = result.events.filter(
      (ev) => TraceEventSchema.safeParse(ev).success
    );

    return NextResponse.json(
      {
        ...result,
        events: validEvents,
        totalEvents: validEvents.length,
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Visualizer service unavailable.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
