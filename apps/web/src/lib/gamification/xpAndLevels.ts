import crypto from 'node:crypto';
import {
  LevelInfo,
  XpActivityType,
  XpTransaction,
} from '@codeorbit/shared';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getPhase12Db } from '@/lib/phase12/db';

export const XP_REWARDS = {
  TUTORIAL_LESSON: 10,
  CODING_CHALLENGE: 15,
  ASSESSMENT: 25,
  PROJECT_MILESTONE: 20,
  PROJECT_BEGINNER: 50,
  PROJECT_INTERMEDIATE: 100,
  PROJECT_ADVANCED: 150,
  COURSE_COMPLETE: 100,
  LEARNING_PATH_COMPLETE: 200,
} as const;

/**
 * XP threshold required to reach `level` (1-indexed).
 * Level 1 = 0, Level 2 = 100, Level 3 = 250, Level 4 = 450, Level 5 = 700, Level 6 = 1000, ...
 */
export function xpThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  return 25 * (level - 1) * (level + 2);
}

export function calculateLevelInfo(rawTotalXp: number): LevelInfo {
  const totalXp = Math.max(0, Math.floor(rawTotalXp));
  let level = 1;
  while (xpThresholdForLevel(level + 1) <= totalXp) {
    level += 1;
  }

  const currentLevelFloorXp = xpThresholdForLevel(level);
  const nextLevelXp = xpThresholdForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - currentLevelFloorXp);
  const xpIntoCurrentLevel = totalXp - currentLevelFloorXp;
  const xpNeededForNextLevel = Math.max(0, nextLevelXp - totalXp);
  const progressPercentage = Math.min(
    100,
    Math.max(0, Math.round((xpIntoCurrentLevel / span) * 100))
  );

  return {
    level,
    totalXp,
    currentLevelFloorXp,
    nextLevelXp,
    xpIntoCurrentLevel,
    xpNeededForNextLevel,
    progressPercentage,
  };
}

export function getTotalXpForOwner(ownerToken: string): number {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const row = db
    .prepare(
      'SELECT COALESCE(SUM(xp_amount), 0) AS total FROM user_xp_transactions WHERE owner_token_hash = ?'
    )
    .get(ownerHash) as { total: number } | undefined;
  return row?.total ?? 0;
}

export function listXpTransactionsForOwner(
  ownerToken: string,
  limit = 30
): XpTransaction[] {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const rows = db
    .prepare(
      `SELECT id, activity_type, activity_id, xp_amount, description, created_at
       FROM user_xp_transactions
       WHERE owner_token_hash = ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(ownerHash, Math.min(100, Math.max(1, limit))) as Array<{
    id: string;
    activity_type: string;
    activity_id: string;
    xp_amount: number;
    description: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    activityType: r.activity_type as XpActivityType,
    activityId: r.activity_id,
    xpAmount: r.xp_amount,
    description: r.description,
    createdAt: r.created_at,
  }));
}

/**
 * Awards XP idempotently inside a SQLite transaction.
 * Duplicate or concurrent calls with the same `idempotencyKey` are ignored safely.
 */
export function awardXpTransaction(params: {
  ownerToken: string;
  activityType: XpActivityType;
  activityId: string;
  xpAmount: number;
  idempotencyKey: string;
  description: string;
  now?: Date;
}): { awarded: boolean; xpAwarded: number; totalXp: number; levelInfo: LevelInfo } {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(params.ownerToken);
  const xpAmount = Math.max(0, Math.floor(params.xpAmount));
  const nowIso = (params.now ?? new Date()).toISOString();

  if (xpAmount === 0) {
    const totalXp = getTotalXpForOwner(params.ownerToken);
    return {
      awarded: false,
      xpAwarded: 0,
      totalXp,
      levelInfo: calculateLevelInfo(totalXp),
    };
  }

  let awarded = false;
  db.exec('BEGIN IMMEDIATE');
  try {
    const info = db
      .prepare(
        `INSERT OR IGNORE INTO user_xp_transactions (
          id, owner_token_hash, activity_type, activity_id, xp_amount,
          idempotency_key, description, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        `xp_${crypto.randomBytes(8).toString('hex')}`,
        ownerHash,
        params.activityType,
        params.activityId,
        xpAmount,
        params.idempotencyKey,
        params.description,
        nowIso
      );
    awarded = Number(info.changes) > 0;
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const totalXp = getTotalXpForOwner(params.ownerToken);
  return {
    awarded,
    xpAwarded: awarded ? xpAmount : 0,
    totalXp,
    levelInfo: calculateLevelInfo(totalXp),
  };
}
