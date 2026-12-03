import { NextRequest, NextResponse } from 'next/server';
import { ExecuteRequestSchema } from '@codeorbit/shared';
import { executeWithJudge0 } from '@/lib/execution/judge0';
import { checkRateLimit } from '@/lib/execution/rateLimit';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait a moment before running again.' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Remaining': '0',
          'Retry-After': String(Math.ceil((rate.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = ExecuteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const result = await executeWithJudge0(parsed.data, req.signal);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        'X-RateLimit-Remaining': String(rate.remaining),
      },
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return NextResponse.json(
        {
          executionId: 'cancelled',
          language: parsed.data.language,
          status: 'CANCELLED',
          statusDescription: 'Execution cancelled by user',
          stdout: '',
          stderr: '',
          compileOutput: '',
          exitCode: null,
          executionTimeMs: null,
          memoryKb: null,
          errorType: 'NONE',
          truncated: false,
        },
        { status: 200 }
      );
    }

    const message = err instanceof Error ? err.message : 'Execution service unavailable';
    return NextResponse.json(
      {
        error: 'Failed to execute code via execution provider.',
        details: message,
      },
      { status: 502 }
    );
  }
}
