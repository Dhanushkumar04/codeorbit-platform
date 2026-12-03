import { NextRequest, NextResponse } from 'next/server';

export const SQL_SESSION_COOKIE = 'codeorbit_sql_session';

export function resolveSqlSessionId(req: NextRequest): {
  sessionId: string;
  isNew: boolean;
} {
  const headerId = req.headers.get('x-sql-session')?.trim();
  if (headerId && /^[a-zA-Z0-9_-]{8,64}$/.test(headerId)) {
    return { sessionId: headerId, isNew: false };
  }

  const cookieId = req.cookies.get(SQL_SESSION_COOKIE)?.value;
  if (cookieId && /^[a-zA-Z0-9_-]{8,64}$/.test(cookieId)) {
    return { sessionId: cookieId, isNew: false };
  }

  return { sessionId: crypto.randomUUID(), isNew: true };
}

export function attachSqlSessionCookie(
  res: NextResponse,
  sessionId: string,
  isNew: boolean
): NextResponse {
  if (isNew) {
    res.cookies.set(SQL_SESSION_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
  }
  return res;
}
