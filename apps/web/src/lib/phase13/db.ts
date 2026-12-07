import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let dbInstance: DatabaseSync | null = null;
let initializedPath: string | null = null;

function resolveDbPath(): string {
  if (process.env.CODEORBIT_PHASE13_DB_PATH) {
    return process.env.CODEORBIT_PHASE13_DB_PATH;
  }
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return path.join(process.cwd(), '.tmp', 'phase13-test.db');
  }
  return path.join(process.cwd(), 'data', 'phase13.db');
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      owner_token TEXT NOT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL,
      provider TEXT,
      model TEXT,
      context_title TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ai_conv_owner ON ai_conversations(owner_token, updated_at DESC);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      context_metadata_json TEXT,
      input_tokens INTEGER,
      output_tokens INTEGER,
      created_at TEXT NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_ai_msg_conv ON ai_messages(conversation_id, created_at ASC);

    CREATE TABLE IF NOT EXISTS sensai_assessments (
      id TEXT PRIMARY KEY,
      owner_token TEXT NOT NULL,
      language TEXT NOT NULL,
      experience_level TEXT NOT NULL,
      goal TEXT NOT NULL,
      weekly_hours INTEGER NOT NULL,
      question_ids_json TEXT NOT NULL,
      overall_score INTEGER,
      estimated_level TEXT,
      result_json TEXT,
      status TEXT NOT NULL DEFAULT 'IN_PROGRESS',
      created_at TEXT NOT NULL,
      submitted_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_sensai_assess_owner ON sensai_assessments(owner_token, created_at DESC);

    CREATE TABLE IF NOT EXISTS sensai_roadmaps (
      id TEXT PRIMARY KEY,
      owner_token TEXT NOT NULL,
      goal TEXT NOT NULL,
      version INTEGER NOT NULL,
      total_estimated_hours REAL NOT NULL,
      items_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sensai_roadmap_owner ON sensai_roadmaps(owner_token, updated_at DESC);

    CREATE TABLE IF NOT EXISTS ai_lab_sessions (
      id TEXT PRIMARY KEY,
      owner_token TEXT NOT NULL,
      title TEXT NOT NULL,
      language TEXT NOT NULL,
      source_code TEXT NOT NULL,
      last_action TEXT,
      provider TEXT,
      model TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ai_lab_owner ON ai_lab_sessions(owner_token, updated_at DESC);

    CREATE TABLE IF NOT EXISTS ai_lab_action_history (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      owner_token TEXT NOT NULL,
      action TEXT NOT NULL,
      prompt TEXT,
      explanation TEXT NOT NULL,
      proposed_code TEXT,
      provider TEXT,
      model TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES ai_lab_sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_usage_events (
      id TEXT PRIMARY KEY,
      owner_token TEXT NOT NULL,
      feature TEXT NOT NULL,
      provider TEXT,
      model TEXT,
      input_tokens INTEGER,
      output_tokens INTEGER,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ai_usage_owner_date ON ai_usage_events(owner_token, feature, created_at DESC);
  `);
}

export function getPhase13Db(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (dbInstance && initializedPath === targetPath) {
    return dbInstance;
  }
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  dbInstance = new DatabaseSync(targetPath);
  initializedPath = targetPath;
  initializeSchema(dbInstance);
  return dbInstance;
}

export function resetPhase13DbForTests(): void {
  const db = getPhase13Db();
  db.exec(`
    DELETE FROM ai_messages;
    DELETE FROM ai_conversations;
    DELETE FROM sensai_assessments;
    DELETE FROM sensai_roadmaps;
    DELETE FROM ai_lab_action_history;
    DELETE FROM ai_lab_sessions;
    DELETE FROM ai_usage_events;
  `);
}
