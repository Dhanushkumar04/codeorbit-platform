import { DatabaseSync } from 'node:sqlite';
import type {
  ColumnSchema,
  SqlExecuteResponse,
  SqlStatementResult,
  TableSchema,
} from '@codeorbit/shared';
import { seedSampleDatabase } from './sampleDatabase';
import {
  splitSqlStatements,
  stripSqlComments,
  validateSqlSafety,
} from './sqlSecurity';

interface SqlSessionEntry {
  db: DatabaseSync;
  lastAccessedAt: number;
}

const MAX_SESSIONS = 200;
const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_STATEMENTS = 20;
const MAX_ROWS_PER_QUERY = 500;

const globalForSql = globalThis as unknown as {
  __codeorbitSqlSessions?: Map<string, SqlSessionEntry>;
};

const sessions =
  globalForSql.__codeorbitSqlSessions ?? new Map<string, SqlSessionEntry>();
globalForSql.__codeorbitSqlSessions = sessions;

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [id, entry] of sessions.entries()) {
    if (now - entry.lastAccessedAt > SESSION_TTL_MS) {
      try {
        entry.db.close();
      } catch {
        // ignore close errors
      }
      sessions.delete(id);
    }
  }

  // Evict oldest if over capacity
  while (sessions.size >= MAX_SESSIONS) {
    const oldestKey = sessions.keys().next().value;
    if (!oldestKey) break;
    const oldest = sessions.get(oldestKey);
    try {
      oldest?.db.close();
    } catch {
      // ignore
    }
    sessions.delete(oldestKey);
  }
}

function createFreshDatabase(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  seedSampleDatabase(db);
  return db;
}

export function getOrCreateSessionDb(sessionId: string): DatabaseSync {
  cleanupExpiredSessions();
  const existing = sessions.get(sessionId);
  if (existing) {
    existing.lastAccessedAt = Date.now();
    return existing.db;
  }

  const db = createFreshDatabase();
  sessions.set(sessionId, { db, lastAccessedAt: Date.now() });
  return db;
}

export function resetSessionDatabase(sessionId: string): TableSchema[] {
  const existing = sessions.get(sessionId);
  if (existing) {
    try {
      existing.db.close();
    } catch {
      // ignore
    }
    sessions.delete(sessionId);
  }

  const fresh = createFreshDatabase();
  sessions.set(sessionId, { db: fresh, lastAccessedAt: Date.now() });
  return getDatabaseSchema(fresh);
}

export function getDatabaseSchema(db: DatabaseSync): TableSchema[] {
  const tablesRaw = db
    .prepare(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name;`
    )
    .all() as { name: string }[];

  return tablesRaw.map((t) => {
    const safeName = t.name.replace(/"/g, '""');
    const colsRaw = db.prepare(`PRAGMA table_info("${safeName}");`).all() as {
      name: string;
      type: string;
      notnull: number;
      pk: number;
    }[];

    const countRow = db
      .prepare(`SELECT COUNT(*) AS cnt FROM "${safeName}";`)
      .get() as { cnt: number };

    const columns: ColumnSchema[] = colsRaw.map((c) => ({
      name: c.name,
      type: c.type || 'ANY',
      isPrimaryKey: c.pk > 0,
      isNullable: c.notnull === 0 && c.pk === 0,
    }));

    return {
      name: t.name,
      rowCount: Number(countRow?.cnt ?? 0),
      columns,
    };
  });
}

export function executeSqlForSession(
  sessionId: string,
  sql: string
): SqlExecuteResponse {
  const safety = validateSqlSafety(sql);
  if (!safety.safe) {
    throw new Error(safety.reason || 'SQL statement is not permitted.');
  }

  const statements = splitSqlStatements(sql);
  if (statements.length === 0) {
    throw new Error('No executable SQL statements found.');
  }
  if (statements.length > MAX_STATEMENTS) {
    throw new Error(
      `Too many statements in one request (max ${MAX_STATEMENTS}).`
    );
  }

  const db = getOrCreateSessionDb(sessionId);
  const results: SqlStatementResult[] = [];
  const totalStart = performance.now();

  for (let i = 0; i < statements.length; i++) {
    const stmtSql = statements[i];
    const start = performance.now();
    const stmt = db.prepare(stmtSql);
    const cleanedStmt = stripSqlComments(stmtSql);
    const isQuery = /^\s*(SELECT|WITH|VALUES|EXPLAIN)\b/i.test(cleanedStmt);

    if (isQuery) {
      const allRows = stmt.all() as Record<string, unknown>[];
      const truncated = allRows.length > MAX_ROWS_PER_QUERY;
      const rows = truncated
        ? allRows.slice(0, MAX_ROWS_PER_QUERY)
        : allRows;
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

      results.push({
        statementIndex: i,
        sql: stmtSql,
        kind: 'QUERY',
        columns,
        rows: rows.map((r) => ({ ...r })),
        rowCount: allRows.length,
        changes: 0,
        truncated,
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
    } else {
      const runInfo = stmt.run();
      results.push({
        statementIndex: i,
        sql: stmtSql,
        kind: 'MUTATION',
        columns: [],
        rows: [],
        rowCount: 0,
        changes: Number(runInfo.changes ?? 0),
        truncated: false,
        durationMs: Math.round((performance.now() - start) * 100) / 100,
      });
    }
  }

  const totalDurationMs = Math.round((performance.now() - totalStart) * 100) / 100;
  const schema = getDatabaseSchema(db);

  return {
    results,
    schema,
    totalDurationMs,
  };
}
