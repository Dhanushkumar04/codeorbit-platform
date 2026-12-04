import crypto from 'node:crypto';
import { StreakInfo } from '@codeorbit/shared';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getPhase12Db } from '@/lib/phase12/db';

const DEFAULT_TIMEZONE = 'UTC';

export function normalizeTimezone(tz?: string | null): string {
  if (!tz || typeof tz !== 'string') return DEFAULT_TIMEZONE;
  try {
    Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date());
    return tz;
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

export function toLocalDateString(date: Date, timezone: string): string {
  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid activity timestamp');
  }
  const safeTz = normalizeTimezone(timezone);
  // en-CA formats reliably as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function addCalendarDays(yyyyMmDd: string, deltaDays: number): string {
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function getStreakForOwner(ownerToken: string): StreakInfo {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);

  const row = db
    .prepare(
      'SELECT current_streak, longest_streak, last_active_date, timezone FROM user_streaks WHERE owner_token_hash = ?'
    )
    .get(ownerHash) as
    | {
        current_streak: number;
        longest_streak: number;
        last_active_date: string | null;
        timezone: string;
      }
    | undefined;

  const days = db
    .prepare(
      'SELECT activity_date FROM user_activity_days WHERE owner_token_hash = ? ORDER BY activity_date DESC LIMIT 90'
    )
    .all(ownerHash) as Array<{ activity_date: string }>;

  return {
    currentStreak: row?.current_streak ?? 0,
    longestStreak: row?.longest_streak ?? 0,
    lastActiveDate: row?.last_active_date ?? null,
    timezone: row?.timezone ?? DEFAULT_TIMEZONE,
    activeDays: days.map((d) => d.activity_date),
  };
}

export function recordStreakActivity(params: {
  ownerToken: string;
  timezone?: string;
  now?: Date;
}): StreakInfo {
  const now = params.now ?? new Date();
  if (Number.isNaN(now.getTime())) {
    throw new Error('Invalid activity timestamp');
  }

  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(params.ownerToken);

  const existing = db
    .prepare(
      'SELECT current_streak, longest_streak, last_active_date, timezone FROM user_streaks WHERE owner_token_hash = ?'
    )
    .get(ownerHash) as
    | {
        current_streak: number;
        longest_streak: number;
        last_active_date: string | null;
        timezone: string;
      }
    | undefined;

  const resolvedTz = params.timezone
    ? normalizeTimezone(params.timezone)
    : existing?.timezone ?? DEFAULT_TIMEZONE;

  const activityDate = toLocalDateString(now, resolvedTz);
  const nowIso = now.toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `INSERT OR IGNORE INTO user_activity_days (
        id, owner_token_hash, activity_date, first_activity_at
      ) VALUES (?, ?, ?, ?)`
    ).run(crypto.randomUUID(), ownerHash, activityDate, nowIso);

    if (!existing) {
      db.prepare(
        `INSERT INTO user_streaks (
          owner_token_hash, current_streak, longest_streak, last_active_date, timezone, updated_at
        ) VALUES (?, 1, 1, ?, ?, ?)`
      ).run(ownerHash, activityDate, resolvedTz, nowIso);
    } else if (existing.last_active_date === activityDate) {
      // Same local calendar day: preserve current streak
      db.prepare(
        'UPDATE user_streaks SET timezone = ?, updated_at = ? WHERE owner_token_hash = ?'
      ).run(resolvedTz, nowIso, ownerHash);
    } else if (
      existing.last_active_date &&
      activityDate < existing.last_active_date
    ) {
      // Replayed older historical event: do not corrupt current streak
      db.prepare(
        'UPDATE user_streaks SET updated_at = ? WHERE owner_token_hash = ?'
      ).run(nowIso, ownerHash);
    } else {
      const yesterday = addCalendarDays(activityDate, -1);
      const nextCurrent =
        existing.last_active_date === yesterday
          ? existing.current_streak + 1
          : 1;
      const nextLongest = Math.max(existing.longest_streak, nextCurrent);

      db.prepare(
        `UPDATE user_streaks
         SET current_streak = ?, longest_streak = ?, last_active_date = ?, timezone = ?, updated_at = ?
         WHERE owner_token_hash = ?`
      ).run(
        nextCurrent,
        nextLongest,
        activityDate,
        resolvedTz,
        nowIso,
        ownerHash
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getStreakForOwner(params.ownerToken);
}
