import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  LanguageId,
  NormalizedVerdict,
  PracticeProgressSummary,
  SanitizedTestCaseResult,
  SubmissionRecord,
} from '@codeorbit/shared';
import { ALL_PROBLEMS, getRawProblemById } from './problems';

const MAX_STORED_SUBMISSIONS_PER_OWNER = 100;
const MAX_STORED_CODE_CHARS = 32_000;

interface SubmissionRow {
  id: string;
  owner_token_hash: string;
  problem_id: string;
  problem_slug: string;
  problem_title: string;
  language: string;
  source_code: string;
  verdict: string;
  passed_test_count: number;
  total_test_count: number;
  execution_time_ms: number | null;
  memory_kb: number | null;
  test_results_json: string;
  created_at: string;
}

const globalForPractice = globalThis as unknown as {
  __codeorbitPracticeDb?: DatabaseSync;
};

export function getPracticeDb(): DatabaseSync {
  if (globalForPractice.__codeorbitPracticeDb) {
    return globalForPractice.__codeorbitPracticeDb;
  }

  let dbPath = ':memory:';
  if (process.env.NODE_ENV !== 'test') {
    const dataDir = path.join(process.cwd(), '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbPath = path.join(dataDir, 'practice.db');
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS practice_submissions (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      problem_slug TEXT NOT NULL,
      problem_title TEXT NOT NULL,
      language TEXT NOT NULL,
      source_code TEXT NOT NULL,
      verdict TEXT NOT NULL,
      passed_test_count INTEGER NOT NULL,
      total_test_count INTEGER NOT NULL,
      execution_time_ms INTEGER,
      memory_kb INTEGER,
      test_results_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_practice_sub_owner_created
      ON practice_submissions(owner_token_hash, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_practice_sub_owner_problem
      ON practice_submissions(owner_token_hash, problem_id);

    CREATE TABLE IF NOT EXISTS practice_bookmarks (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, problem_id)
    );

    CREATE INDEX IF NOT EXISTS idx_practice_bm_owner
      ON practice_bookmarks(owner_token_hash);
  `);

  globalForPractice.__codeorbitPracticeDb = db;
  return db;
}

export function hashPracticeOwner(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function toSubmissionRecord(row: SubmissionRow): SubmissionRecord {
  return {
    id: row.id,
    problemId: row.problem_id,
    problemSlug: row.problem_slug,
    problemTitle: row.problem_title,
    language: row.language as LanguageId,
    sourceCode: row.source_code,
    verdict: row.verdict as NormalizedVerdict,
    passedTestCount: row.passed_test_count,
    totalTestCount: row.total_test_count,
    executionTimeMs: row.execution_time_ms,
    memoryKb: row.memory_kb,
    testResults: JSON.parse(row.test_results_json) as SanitizedTestCaseResult[],
    createdAt: row.created_at,
  };
}

export function recordSubmission(params: {
  ownerToken: string;
  problemId: string;
  problemSlug: string;
  problemTitle: string;
  language: LanguageId;
  sourceCode: string;
  verdict: NormalizedVerdict;
  passedTestCount: number;
  totalTestCount: number;
  executionTimeMs: number | null;
  memoryKb: number | null;
  testResults: SanitizedTestCaseResult[];
}): SubmissionRecord {
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(params.ownerToken);
  const id = `sub_${crypto.randomBytes(8).toString('hex')}`;
  const createdAt = new Date().toISOString();
  const boundedSource =
    params.sourceCode.length > MAX_STORED_CODE_CHARS
      ? params.sourceCode.slice(0, MAX_STORED_CODE_CHARS)
      : params.sourceCode;

  db.prepare(
    `INSERT INTO practice_submissions (
      id, owner_token_hash, problem_id, problem_slug, problem_title,
      language, source_code, verdict, passed_test_count, total_test_count,
      execution_time_ms, memory_kb, test_results_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    ownerHash,
    params.problemId,
    params.problemSlug,
    params.problemTitle,
    params.language,
    boundedSource,
    params.verdict,
    params.passedTestCount,
    params.totalTestCount,
    params.executionTimeMs,
    params.memoryKb,
    JSON.stringify(params.testResults),
    createdAt
  );

  // Enforce retention policy: retain at most MAX_STORED_SUBMISSIONS_PER_OWNER per owner
  db.prepare(
    `DELETE FROM practice_submissions
     WHERE owner_token_hash = ?
       AND id NOT IN (
         SELECT id FROM practice_submissions
         WHERE owner_token_hash = ?
         ORDER BY created_at DESC
         LIMIT ?
       )`
  ).run(ownerHash, ownerHash, MAX_STORED_SUBMISSIONS_PER_OWNER);

  return {
    id,
    problemId: params.problemId,
    problemSlug: params.problemSlug,
    problemTitle: params.problemTitle,
    language: params.language,
    sourceCode: boundedSource,
    verdict: params.verdict,
    passedTestCount: params.passedTestCount,
    totalTestCount: params.totalTestCount,
    executionTimeMs: params.executionTimeMs,
    memoryKb: params.memoryKb,
    testResults: params.testResults,
    createdAt,
  };
}

export function listSubmissionsForOwner(
  ownerToken: string,
  filters?: {
    problemId?: string;
    language?: string;
    verdict?: string;
    limit?: number;
  }
): SubmissionRecord[] {
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(ownerToken);

  const clauses = ['owner_token_hash = ?'];
  const values: (string | number)[] = [ownerHash];

  if (filters?.problemId) {
    clauses.push('problem_id = ?');
    values.push(filters.problemId);
  }
  if (filters?.language && filters.language !== 'all') {
    clauses.push('language = ?');
    values.push(filters.language);
  }
  if (filters?.verdict && filters.verdict !== 'all') {
    clauses.push('verdict = ?');
    values.push(filters.verdict);
  }

  const limit = Math.min(100, Math.max(1, filters?.limit ?? 50));
  values.push(limit);

  const rows = db
    .prepare(
      `SELECT * FROM practice_submissions
       WHERE ${clauses.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(...values) as unknown as SubmissionRow[];

  return rows.map(toSubmissionRecord);
}

export function getSubmissionByIdForOwner(
  ownerToken: string,
  submissionId: string
): SubmissionRecord | null {
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(ownerToken);

  const row = db
    .prepare(
      `SELECT * FROM practice_submissions
       WHERE id = ? AND owner_token_hash = ?`
    )
    .get(submissionId, ownerHash) as SubmissionRow | undefined;

  return row ? toSubmissionRecord(row) : null;
}

export function getBookmarksForOwner(ownerToken: string): string[] {
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(ownerToken);
  const rows = db
    .prepare(
      `SELECT problem_id FROM practice_bookmarks
       WHERE owner_token_hash = ?
       ORDER BY created_at DESC`
    )
    .all(ownerHash) as Array<{ problem_id: string }>;

  return rows.map((r) => r.problem_id);
}

export function addBookmarkForOwner(
  ownerToken: string,
  problemId: string
): string[] {
  if (!getRawProblemById(problemId)) {
    throw new Error('Unknown problemId');
  }
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(ownerToken);
  db.prepare(
    `INSERT OR IGNORE INTO practice_bookmarks (id, owner_token_hash, problem_id, created_at)
     VALUES (?, ?, ?, ?)`
  ).run(crypto.randomUUID(), ownerHash, problemId, new Date().toISOString());

  return getBookmarksForOwner(ownerToken);
}

export function removeBookmarkForOwner(
  ownerToken: string,
  problemId: string
): string[] {
  const db = getPracticeDb();
  const ownerHash = hashPracticeOwner(ownerToken);
  db.prepare(
    `DELETE FROM practice_bookmarks
     WHERE owner_token_hash = ? AND problem_id = ?`
  ).run(ownerHash, problemId);

  return getBookmarksForOwner(ownerToken);
}

export function getPracticeProgressForOwner(
  ownerToken: string
): PracticeProgressSummary {
  const submissions = listSubmissionsForOwner(ownerToken, { limit: 100 });
  const bookmarkedProblemIds = getBookmarksForOwner(ownerToken);

  const solvedSet = new Set<string>();
  const attemptedSet = new Set<string>();
  let acceptedSubmissions = 0;

  for (const sub of submissions) {
    attemptedSet.add(sub.problemId);
    if (sub.verdict === 'ACCEPTED') {
      solvedSet.add(sub.problemId);
      acceptedSubmissions += 1;
    }
  }

  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;
  let easyTotal = 0;
  let mediumTotal = 0;
  let hardTotal = 0;

  for (const p of ALL_PROBLEMS) {
    if (p.difficulty === 'Easy') {
      easyTotal += 1;
      if (solvedSet.has(p.id)) easySolved += 1;
    } else if (p.difficulty === 'Medium') {
      mediumTotal += 1;
      if (solvedSet.has(p.id)) mediumSolved += 1;
    } else {
      hardTotal += 1;
      if (solvedSet.has(p.id)) hardSolved += 1;
    }
  }

  const totalSubmissions = submissions.length;
  const acceptanceRate =
    totalSubmissions > 0
      ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
      : 0;

  return {
    totalProblems: ALL_PROBLEMS.length,
    solvedProblemIds: Array.from(solvedSet),
    attemptedProblemIds: Array.from(attemptedSet),
    bookmarkedProblemIds,
    solvedCount: solvedSet.size,
    attemptedCount: attemptedSet.size,
    easySolved,
    easyTotal,
    mediumSolved,
    mediumTotal,
    hardSolved,
    hardTotal,
    totalSubmissions,
    acceptedSubmissions,
    acceptanceRate,
  };
}

export function clearPracticeDataForTests(): void {
  if (process.env.NODE_ENV !== 'test') return;
  const db = getPracticeDb();
  db.exec(
    'DELETE FROM practice_submissions; DELETE FROM practice_bookmarks;'
  );
}
