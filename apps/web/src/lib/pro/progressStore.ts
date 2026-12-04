import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  CourseProgressRecord,
  LearningPathProgressSummary,
} from '@codeorbit/shared';
import {
  getCourseById,
  getCoursesForLearningPath,
  getLessonById,
  getRawLessonsForCourse,
} from './content';

interface CourseProgressRow {
  id: string;
  owner_token_hash: string;
  course_id: string;
  last_accessed_lesson_id: string | null;
  last_accessed_lesson_slug: string | null;
  started_at: string;
  last_accessed_at: string;
  completed_at: string | null;
}

const globalForProProgress = globalThis as unknown as {
  __codeorbitProProgressDb?: DatabaseSync;
};

function getProProgressDb(): DatabaseSync {
  if (globalForProProgress.__codeorbitProProgressDb) {
    return globalForProProgress.__codeorbitProProgressDb;
  }

  let dbPath = ':memory:';
  if (process.env.NODE_ENV !== 'test') {
    const dataDir = path.join(process.cwd(), '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbPath = path.join(dataDir, 'pro_progress.db');
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS pro_course_progress (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      course_id TEXT NOT NULL,
      last_accessed_lesson_id TEXT,
      last_accessed_lesson_slug TEXT,
      started_at TEXT NOT NULL,
      last_accessed_at TEXT NOT NULL,
      completed_at TEXT,
      UNIQUE(owner_token_hash, course_id)
    );

    CREATE TABLE IF NOT EXISTS pro_lesson_completions (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      course_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed_at TEXT NOT NULL,
      UNIQUE(owner_token_hash, course_id, lesson_id)
    );

    CREATE INDEX IF NOT EXISTS idx_pro_course_owner
      ON pro_course_progress(owner_token_hash, course_id);

    CREATE INDEX IF NOT EXISTS idx_pro_lesson_owner
      ON pro_lesson_completions(owner_token_hash, course_id);
  `);

  globalForProProgress.__codeorbitProProgressDb = db;
  return db;
}

export function hashProgressOwner(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function calculatePercentage(completed: number, total: number): number {
  if (total <= 0) return 0;
  const raw = Math.round((completed / total) * 100);
  return Math.max(0, Math.min(100, raw));
}

function getCompletedLessonIdsForCourse(
  db: DatabaseSync,
  ownerHash: string,
  courseId: string
): string[] {
  const validLessonIds = new Set(
    getRawLessonsForCourse(courseId).map((l) => l.id)
  );
  const rows = db
    .prepare(
      `SELECT lesson_id FROM pro_lesson_completions
       WHERE owner_token_hash = ? AND course_id = ?`
    )
    .all(ownerHash, courseId) as Array<{ lesson_id: string }>;

  return rows
    .map((r) => r.lesson_id)
    .filter((id) => validLessonIds.has(id));
}

function buildCourseProgressRecord(
  db: DatabaseSync,
  ownerHash: string,
  row: CourseProgressRow
): CourseProgressRecord {
  const totalLessons = getRawLessonsForCourse(row.course_id).length;
  const completedLessonIds = getCompletedLessonIdsForCourse(
    db,
    ownerHash,
    row.course_id
  );
  const progressPercentage = calculatePercentage(
    completedLessonIds.length,
    totalLessons
  );

  return {
    id: row.id,
    ownerId: row.owner_token_hash,
    courseId: row.course_id,
    completedLessonIds,
    lastAccessedLessonId: row.last_accessed_lesson_id,
    lastAccessedLessonSlug: row.last_accessed_lesson_slug,
    progressPercentage,
    startedAt: row.started_at,
    lastAccessedAt: row.last_accessed_at,
    completedAt: row.completed_at,
  };
}

export function getCourseProgressForOwner(
  ownerToken: string,
  courseId: string
): CourseProgressRecord | null {
  const db = getProProgressDb();
  const ownerHash = hashProgressOwner(ownerToken);

  const row = db
    .prepare(
      `SELECT * FROM pro_course_progress
       WHERE owner_token_hash = ? AND course_id = ?`
    )
    .get(ownerHash, courseId) as CourseProgressRow | undefined;

  if (!row) return null;
  return buildCourseProgressRecord(db, ownerHash, row);
}

export function getAllCourseProgressForOwner(
  ownerToken: string
): CourseProgressRecord[] {
  const db = getProProgressDb();
  const ownerHash = hashProgressOwner(ownerToken);

  const rows = db
    .prepare(
      `SELECT * FROM pro_course_progress
       WHERE owner_token_hash = ?
       ORDER BY last_accessed_at DESC`
    )
    .all(ownerHash) as unknown as CourseProgressRow[];

  return rows.map((row) => buildCourseProgressRecord(db, ownerHash, row));
}

export function mutateCourseProgress(params: {
  ownerToken: string;
  action: 'start' | 'visit' | 'complete' | 'uncomplete';
  courseId: string;
  lessonId?: string;
  lessonSlug?: string;
}): CourseProgressRecord {
  const course = getCourseById(params.courseId);
  if (!course) {
    throw new Error('Unknown courseId');
  }

  const courseLessons = getRawLessonsForCourse(params.courseId);
  if (params.lessonId) {
    const lesson = getLessonById(params.lessonId);
    if (!lesson || lesson.courseId !== params.courseId) {
      throw new Error('Lesson does not belong to course');
    }
  }

  const db = getProProgressDb();
  const ownerHash = hashProgressOwner(params.ownerToken);
  const now = new Date().toISOString();

  const existing = db
    .prepare(
      `SELECT * FROM pro_course_progress
       WHERE owner_token_hash = ? AND course_id = ?`
    )
    .get(ownerHash, params.courseId) as CourseProgressRow | undefined;

  const lessonObj = params.lessonId ? getLessonById(params.lessonId) : undefined;
  const resolvedLessonId =
    params.lessonId ?? existing?.last_accessed_lesson_id ?? null;
  const resolvedLessonSlug =
    params.lessonSlug ??
    lessonObj?.slug ??
    existing?.last_accessed_lesson_slug ??
    null;

  if (!existing) {
    db.prepare(
      `INSERT INTO pro_course_progress (
        id, owner_token_hash, course_id, last_accessed_lesson_id,
        last_accessed_lesson_slug, started_at, last_accessed_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`
    ).run(
      crypto.randomUUID(),
      ownerHash,
      params.courseId,
      resolvedLessonId,
      resolvedLessonSlug,
      now,
      now
    );
  } else {
    db.prepare(
      `UPDATE pro_course_progress
       SET last_accessed_lesson_id = ?,
           last_accessed_lesson_slug = ?,
           last_accessed_at = ?
       WHERE owner_token_hash = ? AND course_id = ?`
    ).run(
      resolvedLessonId,
      resolvedLessonSlug,
      now,
      ownerHash,
      params.courseId
    );
  }

  if (params.action === 'complete' && params.lessonId) {
    db.prepare(
      `INSERT OR IGNORE INTO pro_lesson_completions (
        id, owner_token_hash, course_id, lesson_id, completed_at
      ) VALUES (?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      ownerHash,
      params.courseId,
      params.lessonId,
      now
    );
  } else if (params.action === 'uncomplete' && params.lessonId) {
    db.prepare(
      `DELETE FROM pro_lesson_completions
       WHERE owner_token_hash = ? AND course_id = ? AND lesson_id = ?`
    ).run(ownerHash, params.courseId, params.lessonId);
  }

  const completedIds = getCompletedLessonIdsForCourse(
    db,
    ownerHash,
    params.courseId
  );
  const isCourseDone =
    courseLessons.length > 0 && completedIds.length >= courseLessons.length;

  db.prepare(
    `UPDATE pro_course_progress
     SET completed_at = ?
     WHERE owner_token_hash = ? AND course_id = ?`
  ).run(isCourseDone ? now : null, ownerHash, params.courseId);

  const updated = getCourseProgressForOwner(params.ownerToken, params.courseId);
  if (!updated) {
    throw new Error('Failed to load updated course progress');
  }
  return updated;
}

export function computeLearningPathProgress(
  learningPathId: string,
  courseProgressList: CourseProgressRecord[]
): LearningPathProgressSummary {
  const pathCourses = getCoursesForLearningPath(learningPathId);
  const progressByCourse = new Map(
    courseProgressList.map((p) => [p.courseId, p])
  );

  let totalLessonCount = 0;
  let completedLessonCount = 0;
  const completedCourseIds: string[] = [];
  let nextRecommendedCourseSlug: string | null = null;
  let lastAccessedAt: string | null = null;

  for (const course of pathCourses) {
    totalLessonCount += course.lessonCount;
    const cp = progressByCourse.get(course.id);

    if (cp) {
      completedLessonCount += cp.completedLessonIds.length;
      if (!lastAccessedAt || cp.lastAccessedAt > lastAccessedAt) {
        lastAccessedAt = cp.lastAccessedAt;
      }
      if (
        course.lessonCount > 0 &&
        cp.completedLessonIds.length >= course.lessonCount
      ) {
        completedCourseIds.push(course.id);
      } else if (!nextRecommendedCourseSlug && course.lessonCount > 0) {
        nextRecommendedCourseSlug = course.slug;
      }
    } else if (!nextRecommendedCourseSlug && course.lessonCount > 0) {
      nextRecommendedCourseSlug = course.slug;
    }
  }

  if (!nextRecommendedCourseSlug && pathCourses.length > 0) {
    nextRecommendedCourseSlug = pathCourses[0].slug;
  }

  return {
    learningPathId,
    completedCourseIds,
    completedLessonCount,
    totalLessonCount,
    progressPercentage: calculatePercentage(
      completedLessonCount,
      totalLessonCount
    ),
    nextRecommendedCourseSlug,
    lastAccessedAt,
  };
}

export function clearProProgressForTests(): void {
  if (process.env.NODE_ENV !== 'test') return;
  const db = getProProgressDb();
  db.exec('DELETE FROM pro_lesson_completions; DELETE FROM pro_course_progress;');
}
