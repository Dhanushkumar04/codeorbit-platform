import { NextRequest, NextResponse } from 'next/server';
import {
  getDatabaseSchema,
  getOrCreateSessionDb,
} from '@/lib/sql/sessionManager';
import {
  attachSqlSessionCookie,
  resolveSqlSessionId,
} from '@/lib/sql/sessionCookie';

export async function GET(req: NextRequest) {
  const { sessionId, isNew } = resolveSqlSessionId(req);
  const db = getOrCreateSessionDb(sessionId);
  const schema = getDatabaseSchema(db);

  const res = NextResponse.json({
    databaseName: 'codeorbit_sample.db',
    dialect: 'SQLite 3',
    tables: schema,
  });

  return attachSqlSessionCookie(res, sessionId, isNew);
}
