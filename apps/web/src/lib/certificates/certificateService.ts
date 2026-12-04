import crypto from 'node:crypto';
import {
  CertificateEligibilityItem,
  CertificateRecord,
  CertificateStatus,
  CertificateType,
  PublicCertificateVerification,
} from '@codeorbit/shared';
import {
  getCourses,
  getCoursesForLearningPath,
  getLearningPaths,
} from '@/lib/pro/content';
import { getAllCourseProgressForOwner } from '@/lib/pro/progressStore';
import { listAssessmentAttemptsForOwner } from '@/lib/assessments/assessmentStore';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getPhase12Db } from '@/lib/phase12/db';
import { getProjectById } from '@/lib/projects/catalog';
import { getAllProjectProgressForOwner } from '@/lib/projects/projectService';

interface CertificateRow {
  id: string;
  verification_code: string;
  owner_token_hash: string;
  recipient_display_name: string;
  title: string;
  certificate_type: string;
  target_id: string;
  completion_date: string;
  issued_at: string;
  issuer_name: string;
  status: string;
  revoked_at: string | null;
}

function toCertificateRecord(
  row: CertificateRow,
  baseUrl = ''
): CertificateRecord {
  return {
    id: row.id,
    verificationCode: row.verification_code,
    recipientDisplayName: row.recipient_display_name,
    title: row.title,
    certificateType: row.certificate_type as CertificateType,
    targetId: row.target_id,
    completionDate: row.completion_date,
    issuedAt: row.issued_at,
    issuerName: 'CodeOrbit',
    status: row.status as CertificateStatus,
    verificationUrl: `${baseUrl}/certificates/verify/${row.verification_code}`,
  };
}

function generateVerificationCode(): string {
  return `CO-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

export function listCertificatesForOwner(
  ownerToken: string,
  baseUrl = ''
): CertificateRecord[] {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);

  const rows = db
    .prepare(
      'SELECT * FROM certificates WHERE owner_token_hash = ? ORDER BY issued_at DESC'
    )
    .all(ownerHash) as unknown as CertificateRow[];

  return rows.map((r) => toCertificateRecord(r, baseUrl));
}

export function getCertificateForOwner(
  ownerToken: string,
  certificateId: string,
  baseUrl = ''
): CertificateRecord | null {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const row = db
    .prepare(
      'SELECT * FROM certificates WHERE id = ? AND owner_token_hash = ?'
    )
    .get(certificateId, ownerHash) as unknown as CertificateRow | undefined;

  return row ? toCertificateRecord(row, baseUrl) : null;
}

export function getEligibilityForOwner(
  ownerToken: string
): CertificateEligibilityItem[] {
  const existing = listCertificatesForOwner(ownerToken);
  const issuedMap = new Map(
    existing.map((c) => [`${c.certificateType}:${c.targetId}`, c.id])
  );

  const items: CertificateEligibilityItem[] = [];

  // 1. Complete Courses (Phase 10) — never issue for PREVIEW_ONLY courses
  const courseProgressList = getAllCourseProgressForOwner(ownerToken);
  const courseProgressMap = new Map(
    courseProgressList.map((p) => [p.courseId, p])
  );

  const completeCourses = getCourses().filter(
    (c) => c.contentStatus === 'COMPLETE'
  );
  for (const course of completeCourses) {
    const prog = courseProgressMap.get(course.id);
    const completedCount = prog?.completedLessonIds.length ?? 0;
    const eligible =
      Boolean(prog?.completedAt) &&
      course.lessonCount > 0 &&
      completedCount >= course.lessonCount;

    items.push({
      certificateType: 'COURSE_COMPLETION',
      targetId: course.id,
      title: course.title,
      eligible,
      alreadyIssuedCertificateId:
        issuedMap.get(`COURSE_COMPLETION:${course.id}`) ?? null,
      reason: eligible
        ? `Completed all ${course.lessonCount} lessons.`
        : `Complete all ${course.lessonCount} lessons (${completedCount}/${course.lessonCount} done).`,
    });
  }

  // 2. Learning Paths (Phase 10) — eligible only if every course in path is COMPLETE and completed
  for (const path of getLearningPaths()) {
    const pathCourses = getCoursesForLearningPath(path.id);
    const allCompleteReady =
      pathCourses.length > 0 &&
      pathCourses.every((c) => c.contentStatus === 'COMPLETE');
    const allUserDone =
      allCompleteReady &&
      pathCourses.every((c) => Boolean(courseProgressMap.get(c.id)?.completedAt));

    items.push({
      certificateType: 'PATH_COMPLETION',
      targetId: path.id,
      title: `${path.title} Path`,
      eligible: allUserDone,
      alreadyIssuedCertificateId:
        issuedMap.get(`PATH_COMPLETION:${path.id}`) ?? null,
      reason: !allCompleteReady
        ? 'Path contains upcoming curriculum-preview courses not yet eligible for path certification.'
        : allUserDone
        ? 'All courses in learning path completed.'
        : 'Complete every course in this learning path.',
    });
  }

  // 3. Completed Guided Projects (Phase 12)
  const projectProgress = getAllProjectProgressForOwner(ownerToken);
  for (const pp of projectProgress) {
    const def = getProjectById(pp.projectId);
    if (!def) continue;
    const eligible =
      pp.reviewStatus === 'COMPLETED' && Boolean(pp.completedAt);

    items.push({
      certificateType: 'PROJECT_COMPLETION',
      targetId: def.id,
      title: def.title,
      eligible,
      alreadyIssuedCertificateId:
        issuedMap.get(`PROJECT_COMPLETION:${def.id}`) ?? null,
      reason: eligible
        ? 'All project milestones and submission checks passed.'
        : 'Complete all milestones and pass project submission checks.',
    });
  }

  // 4. Passed Assessments (Phase 11)
  const attempts = listAssessmentAttemptsForOwner(ownerToken);
  const seenAssessments = new Set<string>();
  for (const att of attempts) {
    if (att.passed !== true || seenAssessments.has(att.assessmentSlug)) continue;
    seenAssessments.add(att.assessmentSlug);

    items.push({
      certificateType: 'ASSESSMENT_PASS',
      targetId: att.assessmentSlug,
      title: att.assessmentTitle,
      eligible: true,
      alreadyIssuedCertificateId:
        issuedMap.get(`ASSESSMENT_PASS:${att.assessmentSlug}`) ?? null,
      reason: `Passed assessment with ${att.percentage ?? 0}%.`,
    });
  }

  return items;
}

export function issueCertificateForOwner(params: {
  ownerToken: string;
  certificateType: CertificateType;
  targetId: string;
  recipientDisplayName: string;
  baseUrl?: string;
}):
  | { ok: true; certificate: CertificateRecord; alreadyExisted: boolean }
  | { ok: false; error: string; status: number } {
  const eligibility = getEligibilityForOwner(params.ownerToken);
  const match = eligibility.find(
    (e) =>
      e.certificateType === params.certificateType &&
      e.targetId === params.targetId
  );

  if (!match || !match.eligible) {
    return {
      ok: false,
      error:
        match?.reason ||
        'You have not satisfied the completion requirements for this certificate.',
      status: 403,
    };
  }

  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(params.ownerToken);

  const existing = db
    .prepare(
      `SELECT * FROM certificates
       WHERE owner_token_hash = ? AND certificate_type = ? AND target_id = ?`
    )
    .get(ownerHash, params.certificateType, params.targetId) as
    | CertificateRow
    | undefined;

  if (existing) {
    return {
      ok: true,
      certificate: toCertificateRecord(existing, params.baseUrl ?? ''),
      alreadyExisted: true,
    };
  }

  const certId = `cert_${crypto.randomBytes(8).toString('hex')}`;
  const verificationCode = generateVerificationCode();
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `INSERT INTO certificates (
        id, verification_code, owner_token_hash, recipient_display_name,
        title, certificate_type, target_id, completion_date, issued_at,
        issuer_name, status, revoked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CodeOrbit', 'ISSUED', NULL)`
    ).run(
      certId,
      verificationCode,
      ownerHash,
      params.recipientDisplayName.trim(),
      match.title,
      params.certificateType,
      params.targetId,
      now,
      now
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const created = getCertificateForOwner(
    params.ownerToken,
    certId,
    params.baseUrl ?? ''
  )!;
  return { ok: true, certificate: created, alreadyExisted: false };
}

export function verifyCertificateByCode(
  verificationCode: string
): PublicCertificateVerification {
  const cleanCode = verificationCode.trim().toUpperCase();
  if (!/^CO-[A-F0-9]{12}$/.test(cleanCode)) {
    return { valid: false, status: 'NOT_FOUND' };
  }

  const db = getPhase12Db();
  const row = db
    .prepare('SELECT * FROM certificates WHERE verification_code = ?')
    .get(cleanCode) as unknown as CertificateRow | undefined;

  if (!row) {
    return { valid: false, status: 'NOT_FOUND' };
  }

  const isIssued = row.status === 'ISSUED';
  return {
    valid: isIssued,
    status: row.status as CertificateStatus,
    certificateId: row.id,
    verificationCode: row.verification_code,
    recipientDisplayName: row.recipient_display_name,
    title: row.title,
    certificateType: row.certificate_type as CertificateType,
    completionDate: row.completion_date,
    issuedAt: row.issued_at,
    issuerName: 'CodeOrbit',
    disclaimer:
      'Recipient display name is user-provided and reflects completion of an independent CodeOrbit learning activity.',
  };
}

export function revokeCertificateById(certificateId: string): boolean {
  const db = getPhase12Db();
  const info = db
    .prepare(
      `UPDATE certificates SET status = 'REVOKED', revoked_at = ? WHERE id = ?`
    )
    .run(new Date().toISOString(), certificateId);
  return Number(info.changes) > 0;
}
