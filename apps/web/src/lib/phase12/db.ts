import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const globalForPhase12 = globalThis as unknown as {
  __codeorbitPhase12Db?: DatabaseSync;
};

/**
 * Centralized SQLite database for Phase 12 (Guided Projects, XP Ledger, Streaks,
 * Achievements, and Certificates). Uses `:memory:` in test environments and
 * `.data/phase12.db` in development/production.
 */
export function getPhase12Db(): DatabaseSync {
  if (globalForPhase12.__codeorbitPhase12Db) {
    return globalForPhase12.__codeorbitPhase12Db;
  }

  let dbPath = ':memory:';
  if (process.env.NODE_ENV !== 'test') {
    const dataDir = path.join(process.cwd(), '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbPath = path.join(dataDir, 'phase12.db');
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS project_user_progress (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      project_id TEXT NOT NULL,
      workspace_project_id TEXT,
      current_milestone_id TEXT,
      review_status TEXT NOT NULL DEFAULT 'NOT_SUBMITTED',
      started_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT,
      UNIQUE(owner_token_hash, project_id)
    );

    CREATE INDEX IF NOT EXISTS idx_p12_proj_owner
      ON project_user_progress(owner_token_hash, project_id);

    CREATE TABLE IF NOT EXISTS project_milestone_completions (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      project_id TEXT NOT NULL,
      milestone_id TEXT NOT NULL,
      verification_mode TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, project_id, milestone_id)
    );

    CREATE TABLE IF NOT EXISTS project_submissions (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      project_id TEXT NOT NULL,
      workspace_project_id TEXT NOT NULL,
      description TEXT NOT NULL,
      preview_url TEXT,
      review_status TEXT NOT NULL,
      check_result_json TEXT NOT NULL,
      submitted_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_p12_proj_sub_owner
      ON project_submissions(owner_token_hash, project_id, submitted_at DESC);

    CREATE TABLE IF NOT EXISTS user_xp_transactions (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      activity_id TEXT NOT NULL,
      xp_amount INTEGER NOT NULL,
      idempotency_key TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, idempotency_key)
    );

    CREATE INDEX IF NOT EXISTS idx_p12_xp_owner
      ON user_xp_transactions(owner_token_hash, created_at DESC);

    CREATE TABLE IF NOT EXISTS user_streaks (
      owner_token_hash TEXT PRIMARY KEY,
      current_streak INTEGER NOT NULL DEFAULT 0,
      longest_streak INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_activity_days (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      first_activity_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, activity_date)
    );

    CREATE INDEX IF NOT EXISTS idx_p12_activity_owner_date
      ON user_activity_days(owner_token_hash, activity_date DESC);

    CREATE TABLE IF NOT EXISTS user_achievements (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, achievement_id)
    );

    CREATE INDEX IF NOT EXISTS idx_p12_ach_owner
      ON user_achievements(owner_token_hash);

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      verification_code TEXT NOT NULL UNIQUE,
      owner_token_hash TEXT NOT NULL,
      recipient_display_name TEXT NOT NULL,
      title TEXT NOT NULL,
      certificate_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      completion_date TEXT NOT NULL,
      issued_at TEXT NOT NULL,
      issuer_name TEXT NOT NULL DEFAULT 'CodeOrbit',
      status TEXT NOT NULL DEFAULT 'ISSUED',
      revoked_at TEXT,
      UNIQUE(owner_token_hash, certificate_type, target_id)
    );

    CREATE INDEX IF NOT EXISTS idx_p12_cert_owner
      ON certificates(owner_token_hash, issued_at DESC);

    CREATE INDEX IF NOT EXISTS idx_p12_cert_code
      ON certificates(verification_code);
  `);

  globalForPhase12.__codeorbitPhase12Db = db;
  return db;
}

export function clearPhase12DataForTests(): void {
  if (process.env.NODE_ENV !== 'test') return;
  const db = getPhase12Db();
  db.exec(`
    DELETE FROM certificates;
    DELETE FROM user_achievements;
    DELETE FROM user_activity_days;
    DELETE FROM user_streaks;
    DELETE FROM user_xp_transactions;
    DELETE FROM project_submissions;
    DELETE FROM project_milestone_completions;
    DELETE FROM project_user_progress;
  `);
}
