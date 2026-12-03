import { NextRequest, NextResponse } from 'next/server';
import { resetSessionDatabase } from '@/lib/sql/sessionManager';
import {
  attachSqlSessionCookie,
  resolveSqlSessionId,
} from '@/lib/sql/sessionCookie';

export async function POST(req: NextRequest) {
  const { sessionId, isNew } = resolveSqlSessionId(req);
  const schema = resetSessionDatabase(sessionId);

  const res = NextResponse.json({
    message: 'Sample database restored.',
    tables: schema,
  });

  return attachSqlSessionCookie(res, sessionId, isNew);
}
