import { NextRequest, NextResponse } from 'next/server';
import { SqlExecuteRequestSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import { executeSqlForSession } from '@/lib/sql/sessionManager';
import {
  attachSqlSessionCookie,
  resolveSqlSessionId,
} from '@/lib/sql/sessionCookie';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  const rate = checkRateLimit(`sql:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before running more queries.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = SqlExecuteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { sessionId, isNew } = resolveSqlSessionId(req);

  try {
    const result = executeSqlForSession(sessionId, parsed.data.sql);
    const res = NextResponse.json(result, { status: 200 });
    return attachSqlSessionCookie(res, sessionId, isNew);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'SQL execution failed.';
    const res = NextResponse.json({ error: message }, { status: 400 });
    return attachSqlSessionCookie(res, sessionId, isNew);
  }
}
