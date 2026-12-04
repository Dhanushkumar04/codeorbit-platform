import crypto from 'node:crypto';
import {
  AssessmentAnswerRecord,
  AssessmentAttemptPublic,
  AssessmentDefinition,
  AssessmentQuestionReview,
  AssessmentResultDetail,
  AttemptStatus,
  LanguageId,
  NormalizedVerdict,
} from '@codeorbit/shared';
import { evaluateSubmission } from '@/lib/practice/judge';
import { getRawProblemBySlug } from '@/lib/practice/problems';
import { getPracticeDb, hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getAssessmentById } from './content';

interface AttemptRow {
  id: string;
  owner_token_hash: string;
  assessment_id: string;
  assessment_slug: string;
  status: string;
  started_at: string;
  deadline_at: string;
  submitted_at: string | null;
  score: number | null;
  max_score: number | null;
  percentage: number | null;
  passed: number | null;
}

interface AnswerRow {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option_id: string | null;
  marked_for_review: number;
  code_submission: string | null;
  code_language: string | null;
  coding_verdict: string | null;
  coding_passed_count: number | null;
  coding_total_count: number | null;
}

function ensureAssessmentTables() {
  const db = getPracticeDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id TEXT PRIMARY KEY,
      owner_token_hash TEXT NOT NULL,
      assessment_id TEXT NOT NULL,
      assessment_slug TEXT NOT NULL,
      status TEXT NOT NULL,
      started_at TEXT NOT NULL,
      deadline_at TEXT NOT NULL,
      submitted_at TEXT,
      score REAL,
      max_score REAL,
      percentage REAL,
      passed INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_assess_attempt_owner
      ON assessment_attempts(owner_token_hash, started_at DESC);

    CREATE TABLE IF NOT EXISTS assessment_answers (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      selected_option_id TEXT,
      marked_for_review INTEGER NOT NULL DEFAULT 0,
      code_submission TEXT,
      code_language TEXT,
      coding_verdict TEXT,
      coding_passed_count INTEGER,
      coding_total_count INTEGER,
      UNIQUE(attempt_id, question_id),
      FOREIGN KEY(attempt_id) REFERENCES assessment_attempts(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_assess_answers_attempt
      ON assessment_answers(attempt_id);
  `);
  return db;
}

function getAnswersMap(attemptId: string): Record<string, AssessmentAnswerRecord> {
  const db = ensureAssessmentTables();
  const rows = db
    .prepare('SELECT * FROM assessment_answers WHERE attempt_id = ?')
    .all(attemptId) as unknown as AnswerRow[];

  const map: Record<string, AssessmentAnswerRecord> = {};
  for (const r of rows) {
    map[r.question_id] = {
      questionId: r.question_id,
      selectedOptionId: r.selected_option_id,
      markedForReview: Boolean(r.marked_for_review),
      codeSubmission: r.code_submission,
      codeLanguage: (r.code_language as LanguageId) ?? null,
      codingVerdict: (r.coding_verdict as NormalizedVerdict) ?? null,
      codingPassedCount: r.coding_passed_count ?? undefined,
      codingTotalCount: r.coding_total_count ?? undefined,
    };
  }
  return map;
}

function computeRemainingSeconds(deadlineAt: string, status: AttemptStatus): number {
  if (status !== 'IN_PROGRESS') return 0;
  const diff = Math.floor((new Date(deadlineAt).getTime() - Date.now()) / 1000);
  return Math.max(0, diff);
}

export function createAssessmentAttempt(
  ownerToken: string,
  assessment: AssessmentDefinition
): AssessmentAttemptPublic {
  if (assessment.status !== 'PUBLISHED' || assessment.questions.length === 0) {
    throw new Error('Assessment is not currently open for attempts.');
  }

  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);
  const id = `att_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date();
  const deadline = new Date(now.getTime() + assessment.durationMinutes * 60_000);

  db.prepare(
    `INSERT INTO assessment_attempts (
      id, owner_token_hash, assessment_id, assessment_slug, status,
      started_at, deadline_at, submitted_at, score, max_score, percentage, passed
    ) VALUES (?, ?, ?, ?, 'IN_PROGRESS', ?, ?, NULL, NULL, NULL, NULL, NULL)`
  ).run(
    id,
    ownerHash,
    assessment.id,
    assessment.slug,
    now.toISOString(),
    deadline.toISOString()
  );

  return {
    id,
    assessmentId: assessment.id,
    assessmentSlug: assessment.slug,
    assessmentTitle: assessment.title,
    status: 'IN_PROGRESS',
    startedAt: now.toISOString(),
    deadlineAt: deadline.toISOString(),
    submittedAt: null,
    remainingSeconds: assessment.durationMinutes * 60,
    answers: {},
  };
}

export async function getAttemptForOwner(
  ownerToken: string,
  attemptId: string
): Promise<AssessmentAttemptPublic | null> {
  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);
  const row = db
    .prepare(
      'SELECT * FROM assessment_attempts WHERE id = ? AND owner_token_hash = ?'
    )
    .get(attemptId, ownerHash) as AttemptRow | undefined;

  if (!row) return null;

  const assessment = getAssessmentById(row.assessment_id);
  if (!assessment) return null;

  // Enforce server-side deadline: if expired while IN_PROGRESS, auto-finalize
  if (
    row.status === 'IN_PROGRESS' &&
    Date.now() > new Date(row.deadline_at).getTime()
  ) {
    await submitAttemptForOwner(ownerToken, attemptId, { autoExpired: true });
    const updated = db
      .prepare('SELECT * FROM assessment_attempts WHERE id = ?')
      .get(attemptId) as unknown as AttemptRow;
    return {
      id: updated.id,
      assessmentId: updated.assessment_id,
      assessmentSlug: updated.assessment_slug,
      assessmentTitle: assessment.title,
      status: updated.status as AttemptStatus,
      startedAt: updated.started_at,
      deadlineAt: updated.deadline_at,
      submittedAt: updated.submitted_at,
      remainingSeconds: 0,
      answers: getAnswersMap(updated.id),
    };
  }

  return {
    id: row.id,
    assessmentId: row.assessment_id,
    assessmentSlug: row.assessment_slug,
    assessmentTitle: assessment.title,
    status: row.status as AttemptStatus,
    startedAt: row.started_at,
    deadlineAt: row.deadline_at,
    submittedAt: row.submitted_at,
    remainingSeconds: computeRemainingSeconds(
      row.deadline_at,
      row.status as AttemptStatus
    ),
    answers: getAnswersMap(row.id),
  };
}

export function saveAttemptAnswer(
  ownerToken: string,
  attemptId: string,
  input: {
    questionId: string;
    selectedOptionId?: string | null;
    markedForReview?: boolean;
    codeSubmission?: string | null;
    codeLanguage?: LanguageId | null;
  }
): { ok: true; answer: AssessmentAnswerRecord } | { ok: false; error: string; status: number } {
  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);

  const row = db
    .prepare(
      'SELECT * FROM assessment_attempts WHERE id = ? AND owner_token_hash = ?'
    )
    .get(attemptId, ownerHash) as AttemptRow | undefined;

  if (!row) {
    return { ok: false, error: 'Attempt not found', status: 404 };
  }
  if (row.status !== 'IN_PROGRESS') {
    return { ok: false, error: 'Submitted attempts cannot be modified', status: 409 };
  }
  if (Date.now() > new Date(row.deadline_at).getTime()) {
    return { ok: false, error: 'Assessment deadline has expired', status: 409 };
  }

  const assessment = getAssessmentById(row.assessment_id);
  const question = assessment?.questions.find((q) => q.id === input.questionId);
  if (!question) {
    return { ok: false, error: 'Invalid questionId for this assessment', status: 400 };
  }

  const existing = db
    .prepare(
      'SELECT * FROM assessment_answers WHERE attempt_id = ? AND question_id = ?'
    )
    .get(attemptId, input.questionId) as AnswerRow | undefined;

  const selectedOption =
    input.selectedOptionId !== undefined
      ? input.selectedOptionId
      : existing?.selected_option_id ?? null;
  const marked =
    input.markedForReview !== undefined
      ? input.markedForReview
        ? 1
        : 0
      : existing?.marked_for_review ?? 0;
  const codeSub =
    input.codeSubmission !== undefined
      ? input.codeSubmission
      : existing?.code_submission ?? null;
  const codeLang =
    input.codeLanguage !== undefined
      ? input.codeLanguage
      : existing?.code_language ?? null;

  if (!existing) {
    db.prepare(
      `INSERT INTO assessment_answers (
        id, attempt_id, question_id, selected_option_id, marked_for_review,
        code_submission, code_language
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      attemptId,
      input.questionId,
      selectedOption,
      marked,
      codeSub,
      codeLang
    );
  } else {
    db.prepare(
      `UPDATE assessment_answers
       SET selected_option_id = ?, marked_for_review = ?, code_submission = ?, code_language = ?
       WHERE attempt_id = ? AND question_id = ?`
    ).run(
      selectedOption,
      marked,
      codeSub,
      codeLang,
      attemptId,
      input.questionId
    );
  }

  return {
    ok: true,
    answer: {
      questionId: input.questionId,
      selectedOptionId: selectedOption,
      markedForReview: Boolean(marked),
      codeSubmission: codeSub,
      codeLanguage: (codeLang as LanguageId) ?? null,
    },
  };
}

export async function submitAttemptForOwner(
  ownerToken: string,
  attemptId: string,
  options?: { autoExpired?: boolean }
): Promise<
  | { ok: true; result: AssessmentResultDetail }
  | { ok: false; error: string; status: number }
> {
  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);

  const row = db
    .prepare(
      'SELECT * FROM assessment_attempts WHERE id = ? AND owner_token_hash = ?'
    )
    .get(attemptId, ownerHash) as AttemptRow | undefined;

  if (!row) {
    return { ok: false, error: 'Attempt not found', status: 404 };
  }

  const assessment = getAssessmentById(row.assessment_id);
  if (!assessment) {
    return { ok: false, error: 'Assessment definition missing', status: 404 };
  }

  if (row.status !== 'IN_PROGRESS') {
    const existingResult = getAttemptResultForOwner(ownerToken, attemptId);
    if (existingResult) {
      return { ok: true, result: existingResult };
    }
  }

  const answers = getAnswersMap(attemptId);
  let totalScore = 0;
  let maxScore = 0;

  for (const q of assessment.questions) {
    maxScore += q.marks;
    const ans = answers[q.id];

    if (q.type === 'MCQ') {
      if (ans?.selectedOptionId && ans.selectedOptionId === q.correctOptionId) {
        totalScore += q.marks;
      }
    } else if (q.type === 'CODING' && q.problemSlug) {
      if (ans?.codeSubmission && ans.codeLanguage) {
        const problem = getRawProblemBySlug(q.problemSlug);
        if (problem && problem.supportedLanguages.includes(ans.codeLanguage)) {
          try {
            const judged = await evaluateSubmission({
              problem,
              language: ans.codeLanguage,
              sourceCode: ans.codeSubmission,
            });
            const earned =
              judged.verdict === 'ACCEPTED'
                ? q.marks
                : judged.totalTestCount > 0
                ? Math.round(
                    ((judged.passedTestCount / judged.totalTestCount) * q.marks) *
                      10
                  ) / 10
                : 0;
            totalScore += earned;

            db.prepare(
              `UPDATE assessment_answers
               SET coding_verdict = ?, coding_passed_count = ?, coding_total_count = ?
               WHERE attempt_id = ? AND question_id = ?`
            ).run(
              judged.verdict,
              judged.passedTestCount,
              judged.totalTestCount,
              attemptId,
              q.id
            );
          } catch {
            // Preserve attempt if execution provider is unavailable
            db.prepare(
              `UPDATE assessment_answers
               SET coding_verdict = 'INTERNAL_ERROR'
               WHERE attempt_id = ? AND question_id = ?`
            ).run(attemptId, q.id);
          }
        }
      }
    }
  }

  const nowIso = new Date().toISOString();
  const isExpired =
    options?.autoExpired || Date.now() > new Date(row.deadline_at).getTime();
  const finalStatus: AttemptStatus = isExpired ? 'EXPIRED' : 'SUBMITTED';
  const percentage =
    maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const passed = percentage >= assessment.passPercentage ? 1 : 0;

  db.prepare(
    `UPDATE assessment_attempts
     SET status = ?, submitted_at = ?, score = ?, max_score = ?, percentage = ?, passed = ?
     WHERE id = ? AND owner_token_hash = ?`
  ).run(
    finalStatus,
    nowIso,
    totalScore,
    maxScore,
    percentage,
    passed,
    attemptId,
    ownerHash
  );

  const result = getAttemptResultForOwner(ownerToken, attemptId);
  if (!result) {
    return { ok: false, error: 'Failed to load scored result', status: 500 };
  }
  return { ok: true, result };
}

export function getAttemptResultForOwner(
  ownerToken: string,
  attemptId: string
): AssessmentResultDetail | null {
  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);

  const row = db
    .prepare(
      'SELECT * FROM assessment_attempts WHERE id = ? AND owner_token_hash = ?'
    )
    .get(attemptId, ownerHash) as AttemptRow | undefined;

  if (!row || row.status === 'IN_PROGRESS') return null;

  const assessment = getAssessmentById(row.assessment_id);
  if (!assessment) return null;

  const answers = getAnswersMap(attemptId);
  const questionReviews: AssessmentQuestionReview[] = [];
  let correctCount = 0;

  for (const q of assessment.questions.slice().sort((a, b) => a.order - b.order)) {
    const ans = answers[q.id];
    if (q.type === 'MCQ') {
      const isCorrect =
        Boolean(ans?.selectedOptionId) &&
        ans?.selectedOptionId === q.correctOptionId;
      if (isCorrect) correctCount += 1;
      questionReviews.push({
        questionId: q.id,
        title: q.title,
        type: 'MCQ',
        marks: q.marks,
        earnedMarks: isCorrect ? q.marks : 0,
        isCorrect,
        selectedOptionId: ans?.selectedOptionId ?? null,
        correctOptionId: q.correctOptionId ?? null,
        explanation: q.explanation,
      });
    } else {
      const isCorrect = ans?.codingVerdict === 'ACCEPTED';
      if (isCorrect) correctCount += 1;
      const earned = isCorrect
        ? q.marks
        : ans?.codingTotalCount && ans.codingPassedCount
        ? Math.round(
            ((ans.codingPassedCount / ans.codingTotalCount) * q.marks) * 10
          ) / 10
        : 0;
      questionReviews.push({
        questionId: q.id,
        title: q.title,
        type: 'CODING',
        marks: q.marks,
        earnedMarks: earned,
        isCorrect,
        codingVerdict: ans?.codingVerdict ?? null,
      });
    }
  }

  const submittedMs = row.submitted_at
    ? new Date(row.submitted_at).getTime()
    : Date.now();
  const startedMs = new Date(row.started_at).getTime();
  const timeUsedSeconds = Math.max(
    0,
    Math.min(
      assessment.durationMinutes * 60,
      Math.round((submittedMs - startedMs) / 1000)
    )
  );

  const missedCount = questionReviews.filter((r) => !r.isCorrect).length;
  const improvementAreas =
    missedCount > 0 ? assessment.topics.slice(0, 3) : [];

  return {
    attemptId: row.id,
    assessmentSlug: assessment.slug,
    assessmentTitle: assessment.title,
    status: row.status as AttemptStatus,
    score: row.score ?? 0,
    maxScore: row.max_score ?? 0,
    percentage: row.percentage ?? 0,
    passPercentage: assessment.passPercentage,
    passed: Boolean(row.passed),
    correctCount,
    totalQuestions: assessment.questions.length,
    timeUsedSeconds,
    startedAt: row.started_at,
    submittedAt: row.submitted_at ?? new Date().toISOString(),
    questionReviews,
    improvementAreas,
  };
}

export function listAssessmentAttemptsForOwner(
  ownerToken: string,
  assessmentSlug?: string
): Array<{
  attemptId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  status: AttemptStatus;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
  passed: boolean | null;
  startedAt: string;
  submittedAt: string | null;
}> {
  const db = ensureAssessmentTables();
  const ownerHash = hashPracticeOwner(ownerToken);

  const rows = assessmentSlug
    ? (db
        .prepare(
          `SELECT * FROM assessment_attempts
           WHERE owner_token_hash = ? AND assessment_slug = ?
           ORDER BY started_at DESC LIMIT 25`
        )
        .all(ownerHash, assessmentSlug) as unknown as AttemptRow[])
    : (db
        .prepare(
          `SELECT * FROM assessment_attempts
           WHERE owner_token_hash = ?
           ORDER BY started_at DESC LIMIT 25`
        )
        .all(ownerHash) as unknown as AttemptRow[]);

  return rows.map((r) => {
    const def = getAssessmentById(r.assessment_id);
    return {
      attemptId: r.id,
      assessmentSlug: r.assessment_slug,
      assessmentTitle: def?.title ?? r.assessment_slug,
      status: r.status as AttemptStatus,
      score: r.score,
      maxScore: r.max_score,
      percentage: r.percentage,
      passed: r.passed === null ? null : Boolean(r.passed),
      startedAt: r.started_at,
      submittedAt: r.submitted_at,
    };
  });
}

export function clearAssessmentDataForTests(): void {
  if (process.env.NODE_ENV !== 'test') return;
  const db = ensureAssessmentTables();
  db.exec('DELETE FROM assessment_answers; DELETE FROM assessment_attempts;');
}
