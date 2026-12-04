import { NextRequest, NextResponse } from 'next/server';
import { StreakTimezoneSchema } from '@codeorbit/shared';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getPhase12Db } from '@/lib/phase12/db';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import {
  getStreakForOwner,
  normalizeTimezone,
} from '@/lib/gamification/streaks';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const streak = getStreakForOwner(token);
  const res = NextResponse.json({ streak }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}

export async function PUT(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = StreakTimezoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid timezone payload' },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const tz = normalizeTimezone(parsed.data.timezone);
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(token);

  db.prepare(
    `INSERT INTO user_streaks (owner_token_hash, current_streak, longest_streak, last_active_date, timezone, updated_at)
     VALUES (?, 0, 0, NULL, ?, ?)
     ON CONFLICT(owner_token_hash) DO UPDATE SET timezone = excluded.timezone, updated_at = excluded.updated_at`
  ).run(ownerHash, tz, new Date().toISOString());

  const streak = getStreakForOwner(token);
  const res = NextResponse.json({ streak }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
