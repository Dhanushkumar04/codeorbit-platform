import { NextResponse } from 'next/server';
import { getPublicAiStatus } from '@codeorbit/ai';
import { getPhase14Db } from '@/lib/phase14/db';
import { getEmailDeliveryStatus } from '@/lib/security/emailService';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbOk = false;
  try {
    const db = getPhase14Db();
    db.prepare('SELECT 1 AS ok').get();
    dbOk = true;
  } catch {
    dbOk = false;
  }

  const ai = getPublicAiStatus();
  const email = getEmailDeliveryStatus();

  return NextResponse.json(
    {
      status: dbOk ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      checks: {
        database: dbOk ? 'up' : 'down',
        aiProvider: ai.configured ? 'configured' : 'unconfigured',
        emailDelivery: email.configured ? 'configured' : 'unconfigured',
      },
    },
    { status: dbOk ? 200 : 503 }
  );
}
