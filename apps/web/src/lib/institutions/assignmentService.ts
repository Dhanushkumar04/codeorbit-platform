import crypto from 'node:crypto';
import {
  AssignmentRecord,
  AssignmentStatus,
  AssignmentType,
  InstitutionalSubmissionRecord,
} from '@codeorbit/shared';
import { AuthError } from '@/lib/auth/authService';
import {
  requireClassroomAccess,
  requirePermission,
  requireSubmissionAccess,
} from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/institutions/auditService';
import { getPhase14Db } from '@/lib/phase14/db';
import { GUIDED_PROJECTS } from '@/lib/projects/catalog';

interface AssignmentRow {
  id: string;
  organization_id: string;
  classroom_id: string;
  title: string;
  description: string;
  assignment_type: AssignmentType;
  resource_type: string | null;
  resource_id: string | null;
  custom_instructions: string;
  status: AssignmentStatus;
  maximum_score: number;
  due_at: string | null;
  due_timezone: string;
  allow_late_submissions: number;
  allow_resubmissions: number;
  created_by_user_id: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapAssignment(row: AssignmentRow): AssignmentRecord {
  return {
    id: row.id,
    organizationId: row.organization_id,
    classroomId: row.classroom_id,
    title: row.title,
    description: row.description,
    assignmentType: row.assignment_type,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    customInstructions: row.custom_instructions,
    status: row.status,
    maximumScore: row.maximum_score,
    dueAt: row.due_at,
    dueTimezone: row.due_timezone,
    allowLateSubmissions: Boolean(row.allow_late_submissions),
    allowResubmissions: Boolean(row.allow_resubmissions),
    createdByUserId: row.created_by_user_id,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateAttachedResource(assignmentType: AssignmentType, resourceId?: string | null): void {
  if (!resourceId) return;
  if (assignmentType === 'PROJECT') {
    const exists = GUIDED_PROJECTS.some((p) => p.id === resourceId || p.slug === resourceId);
    if (!exists) {
      throw new AuthError('INVALID_RESOURCE', 'Referenced guided project does not exist.', 400);
    }
  }
}

export function createAssignment(
  userId: string,
  classroomId: string,
  input: {
    title: string;
    description?: string;
    assignmentType: AssignmentType;
    resourceType?: string | null;
    resourceId?: string | null;
    customInstructions?: string;
    maximumScore?: number;
    dueAt?: string | null;
    dueTimezone?: string;
    allowLateSubmissions?: boolean;
    allowResubmissions?: boolean;
  }
): AssignmentRecord {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'assignments.create');
  validateAttachedResource(input.assignmentType, input.resourceId);

  const db = getPhase14Db();
  const id = `asg_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO assignments
     (id, organization_id, classroom_id, title, description, assignment_type, resource_type, resource_id,
      custom_instructions, status, maximum_score, due_at, due_timezone, allow_late_submissions,
      allow_resubmissions, created_by_user_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    access.organizationId,
    access.classroomId,
    input.title.trim(),
    input.description ?? '',
    input.assignmentType,
    input.resourceType ?? null,
    input.resourceId ?? null,
    input.customInstructions ?? '',
    input.maximumScore ?? 100,
    input.dueAt ?? null,
    input.dueTimezone ?? 'UTC',
    input.allowLateSubmissions !== false ? 1 : 0,
    input.allowResubmissions !== false ? 1 : 0,
    userId,
    now,
    now
  );

  recordAuditLog({
    organizationId: access.organizationId,
    actorUserId: userId,
    action: 'assignment.created',
    resourceType: 'assignment',
    resourceId: id,
    metadata: { classroomId: access.classroomId },
  });

  return getAssignmentDetail(userId, id);
}

export function listAssignmentsForClassroom(
  userId: string,
  classroomId: string
): AssignmentRecord[] {
  const access = requireClassroomAccess(userId, classroomId);
  const db = getPhase14Db();
  const isStaff = access.classroomRole !== 'STUDENT';

  const rows = isStaff
    ? (db
        .prepare(
          `SELECT * FROM assignments WHERE classroom_id = ? AND organization_id = ? ORDER BY created_at DESC`
        )
        .all(access.classroomId, access.organizationId) as unknown as AssignmentRow[])
    : (db
        .prepare(
          `SELECT * FROM assignments WHERE classroom_id = ? AND organization_id = ? AND status IN ('PUBLISHED', 'CLOSED') ORDER BY created_at DESC`
        )
        .all(access.classroomId, access.organizationId) as unknown as AssignmentRow[]);

  return rows.map(mapAssignment);
}

export function getAssignmentDetail(userId: string, assignmentId: string): AssignmentRecord {
  const db = getPhase14Db();
  const row = db
    .prepare(`SELECT * FROM assignments WHERE id = ?`)
    .get(assignmentId) as unknown as AssignmentRow | undefined;

  if (!row) {
    throw new AuthError('NOT_FOUND', 'Assignment not found.', 404);
  }
  const access = requireClassroomAccess(userId, row.classroom_id);
  if (access.classroomRole === 'STUDENT' && row.status === 'DRAFT') {
    throw new AuthError('FORBIDDEN', 'This assignment is not yet published.', 403);
  }
  return mapAssignment(row);
}

export function updateAssignment(
  userId: string,
  assignmentId: string,
  input: Partial<{
    title: string;
    description: string;
    customInstructions: string;
    status: AssignmentStatus;
    maximumScore: number;
    dueAt: string | null;
    dueTimezone: string;
    allowLateSubmissions: boolean;
    allowResubmissions: boolean;
  }>
): AssignmentRecord {
  const db = getPhase14Db();
  const row = db
    .prepare(`SELECT * FROM assignments WHERE id = ?`)
    .get(assignmentId) as unknown as AssignmentRow | undefined;
  if (!row) {
    throw new AuthError('NOT_FOUND', 'Assignment not found.', 404);
  }
  const access = requireClassroomAccess(userId, row.classroom_id, { requireStaff: true });
  requirePermission(
    userId,
    access.organizationId,
    input.status === 'PUBLISHED' ? 'assignments.publish' : 'assignments.update'
  );

  const now = new Date().toISOString();
  const nextStatus = input.status ?? row.status;
  const publishedAt =
    nextStatus === 'PUBLISHED' && !row.published_at ? now : row.published_at;

  db.prepare(
    `UPDATE assignments
     SET title = ?, description = ?, custom_instructions = ?, status = ?, maximum_score = ?,
         due_at = ?, due_timezone = ?, allow_late_submissions = ?, allow_resubmissions = ?,
         published_at = ?, updated_at = ?
     WHERE id = ? AND organization_id = ?`
  ).run(
    input.title?.trim() ?? row.title,
    input.description ?? row.description,
    input.customInstructions ?? row.custom_instructions,
    nextStatus,
    input.maximumScore ?? row.maximum_score,
    input.dueAt !== undefined ? input.dueAt : row.due_at,
    input.dueTimezone ?? row.due_timezone,
    input.allowLateSubmissions !== undefined
      ? input.allowLateSubmissions
        ? 1
        : 0
      : row.allow_late_submissions,
    input.allowResubmissions !== undefined
      ? input.allowResubmissions
        ? 1
        : 0
      : row.allow_resubmissions,
    publishedAt,
    now,
    assignmentId,
    access.organizationId
  );

  if (input.status && input.status !== row.status) {
    recordAuditLog({
      organizationId: access.organizationId,
      actorUserId: userId,
      action: `assignment.status_${input.status.toLowerCase()}`,
      resourceType: 'assignment',
      resourceId: assignmentId,
    });
  }

  return getAssignmentDetail(userId, assignmentId);
}

export function submitAssignment(
  userId: string,
  assignmentId: string,
  input: { submissionType: string; submissionPayload: string }
): InstitutionalSubmissionRecord {
  const db = getPhase14Db();
  const asg = db
    .prepare(`SELECT * FROM assignments WHERE id = ?`)
    .get(assignmentId) as unknown as AssignmentRow | undefined;

  if (!asg) {
    throw new AuthError('NOT_FOUND', 'Assignment not found.', 404);
  }
  const access = requireClassroomAccess(userId, asg.classroom_id);
  requirePermission(userId, access.organizationId, 'submissions.create');

  if (asg.status !== 'PUBLISHED') {
    throw new AuthError('ASSIGNMENT_CLOSED', 'Assignment is not open for submissions.', 400);
  }

  if (asg.due_at && new Date(asg.due_at).getTime() < Date.now() && !asg.allow_late_submissions) {
    throw new AuthError('DEADLINE_PASSED', 'Assignment deadline has passed.', 400);
  }

  const prevRow = db
    .prepare(
      `SELECT COUNT(*) AS cnt, MAX(version) AS max_v
       FROM assignment_submissions
       WHERE assignment_id = ? AND organization_id = ? AND student_user_id = ?`
    )
    .get(assignmentId, access.organizationId, userId) as { cnt: number; max_v: number | null };

  if (prevRow.cnt > 0 && !asg.allow_resubmissions) {
    throw new AuthError('RESUBMISSION_NOT_ALLOWED', 'Resubmissions are disabled for this assignment.', 400);
  }

  const version = (prevRow.max_v ?? 0) + 1;
  const id = `sub_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO assignment_submissions
     (id, organization_id, assignment_id, classroom_id, student_user_id, submission_type,
      submission_payload, version, status, maximum_score, submitted_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, ?, ?)`
  ).run(
    id,
    access.organizationId,
    assignmentId,
    asg.classroom_id,
    userId,
    input.submissionType,
    input.submissionPayload,
    version,
    asg.maximum_score,
    now,
    now
  );

  recordAuditLog({
    organizationId: access.organizationId,
    actorUserId: userId,
    action: 'submission.created',
    resourceType: 'submission',
    resourceId: id,
    metadata: { assignmentId, version },
  });

  return getSubmissionById(userId, id);
}

export function getSubmissionById(userId: string, submissionId: string): InstitutionalSubmissionRecord {
  const { submission } = requireSubmissionAccess(userId, submissionId);
  const db = getPhase14Db();
  const row = db
    .prepare(
      `SELECT s.*, u.name AS student_name
       FROM assignment_submissions s
       JOIN auth_users u ON u.id = s.student_user_id
       WHERE s.id = ? AND s.organization_id = ?`
    )
    .get(submission.id, submission.organizationId) as unknown as {
    id: string;
    organization_id: string;
    assignment_id: string;
    classroom_id: string;
    student_user_id: string;
    student_name: string;
    submission_type: string;
    submission_payload: string;
    version: number;
    status: 'SUBMITTED' | 'GRADED' | 'RETURNED';
    score: number | null;
    maximum_score: number;
    feedback: string | null;
    graded_by_user_id: string | null;
    graded_at: string | null;
    submitted_at: string;
    updated_at: string;
  };

  return {
    id: row.id,
    organizationId: row.organization_id,
    assignmentId: row.assignment_id,
    classroomId: row.classroom_id,
    studentUserId: row.student_user_id,
    studentName: row.student_name,
    submissionType: row.submission_type,
    submissionPayload: row.submission_payload,
    version: row.version,
    status: row.status,
    score: row.score,
    maximumScore: row.maximum_score,
    feedback: row.feedback,
    gradedByUserId: row.graded_by_user_id,
    gradedAt: row.graded_at,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

export function listSubmissionsForAssignment(
  userId: string,
  assignmentId: string
): InstitutionalSubmissionRecord[] {
  const asg = getAssignmentDetail(userId, assignmentId);
  const access = requireClassroomAccess(userId, asg.classroomId);
  const db = getPhase14Db();
  const isStaff = access.classroomRole !== 'STUDENT';

  const rows = isStaff
    ? (db
        .prepare(
          `SELECT s.*, u.name AS student_name
           FROM assignment_submissions s
           JOIN auth_users u ON u.id = s.student_user_id
           WHERE s.assignment_id = ? AND s.organization_id = ?
           ORDER BY s.submitted_at DESC`
        )
        .all(assignmentId, access.organizationId) as unknown as Array<Record<string, unknown>>)
    : (db
        .prepare(
          `SELECT s.*, u.name AS student_name
           FROM assignment_submissions s
           JOIN auth_users u ON u.id = s.student_user_id
           WHERE s.assignment_id = ? AND s.organization_id = ? AND s.student_user_id = ?
           ORDER BY s.submitted_at DESC`
        )
        .all(assignmentId, access.organizationId, userId) as unknown as Array<Record<string, unknown>>);

  return rows.map((row) => ({
    id: String(row.id),
    organizationId: String(row.organization_id),
    assignmentId: String(row.assignment_id),
    classroomId: String(row.classroom_id),
    studentUserId: String(row.student_user_id),
    studentName: String(row.student_name ?? ''),
    submissionType: String(row.submission_type),
    submissionPayload: String(row.submission_payload),
    version: Number(row.version),
    status: row.status as 'SUBMITTED' | 'GRADED' | 'RETURNED',
    score: row.score !== null ? Number(row.score) : null,
    maximumScore: Number(row.maximum_score),
    feedback: row.feedback !== null ? String(row.feedback) : null,
    gradedByUserId: row.graded_by_user_id !== null ? String(row.graded_by_user_id) : null,
    gradedAt: row.graded_at !== null ? String(row.graded_at) : null,
    submittedAt: String(row.submitted_at),
    updatedAt: String(row.updated_at),
  }));
}

export function gradeSubmission(
  graderUserId: string,
  submissionId: string,
  input: { score: number; feedback: string; status: 'GRADED' | 'RETURNED' }
): InstitutionalSubmissionRecord {
  const { classroomAccess, submission } = requireSubmissionAccess(graderUserId, submissionId, {
    requireGrader: true,
  });
  requirePermission(graderUserId, classroomAccess.organizationId, 'submissions.grade');

  const db = getPhase14Db();
  const row = db
    .prepare(`SELECT maximum_score FROM assignment_submissions WHERE id = ? AND organization_id = ?`)
    .get(submission.id, submission.organizationId) as { maximum_score: number };

  if (input.score > row.maximum_score) {
    throw new AuthError(
      'INVALID_SCORE',
      `Score cannot exceed maximum score (${row.maximum_score}).`,
      400
    );
  }

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(
      `UPDATE assignment_submissions
       SET score = ?, feedback = ?, status = ?, graded_by_user_id = ?, graded_at = ?, updated_at = ?
       WHERE id = ? AND organization_id = ?`
    ).run(
      input.score,
      input.feedback,
      input.status,
      graderUserId,
      now,
      now,
      submission.id,
      submission.organizationId
    );

    recordAuditLog({
      organizationId: submission.organizationId,
      actorUserId: graderUserId,
      action: 'submission.graded',
      resourceType: 'submission',
      resourceId: submission.id,
      metadata: { score: input.score, status: input.status },
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getSubmissionById(graderUserId, submission.id);
}

export function getClassroomAnalytics(userId: string, classroomId: string) {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'analytics.read.class');
  const db = getPhase14Db();

  const enrolledStudents = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM classroom_memberships WHERE classroom_id = ? AND organization_id = ? AND classroom_role = 'STUDENT' AND status = 'ACTIVE'`
      )
      .get(classroomId, access.organizationId) as { cnt: number }
  ).cnt;

  const publishedAssignments = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignments WHERE classroom_id = ? AND organization_id = ? AND status = 'PUBLISHED'`
      )
      .get(classroomId, access.organizationId) as { cnt: number }
  ).cnt;

  const totalSubmissions = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignment_submissions WHERE classroom_id = ? AND organization_id = ?`
      )
      .get(classroomId, access.organizationId) as { cnt: number }
  ).cnt;

  const pendingReviews = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignment_submissions WHERE classroom_id = ? AND organization_id = ? AND status = 'SUBMITTED'`
      )
      .get(classroomId, access.organizationId) as { cnt: number }
  ).cnt;

  const gradedCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignment_submissions WHERE classroom_id = ? AND organization_id = ? AND status = 'GRADED'`
      )
      .get(classroomId, access.organizationId) as { cnt: number }
  ).cnt;

  const avgRow = db
    .prepare(
      `SELECT AVG(score) AS avg_score FROM assignment_submissions WHERE classroom_id = ? AND organization_id = ? AND status = 'GRADED' AND score IS NOT NULL`
    )
    .get(classroomId, access.organizationId) as { avg_score: number | null };

  return {
    classroomId,
    organizationId: access.organizationId,
    enrolledStudents,
    publishedAssignments,
    totalSubmissions,
    pendingReviews,
    gradedCount,
    averageScore: avgRow.avg_score !== null ? Math.round(avgRow.avg_score * 10) / 10 : null,
  };
}

export function getOrganizationAnalytics(userId: string, orgIdOrSlug: string) {
  const membership = requirePermission(userId, orgIdOrSlug, 'analytics.read.organization');
  const db = getPhase14Db();

  const classrooms = (
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM classrooms WHERE organization_id = ? AND status = 'ACTIVE'`)
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const students = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM organization_memberships WHERE organization_id = ? AND role = 'STUDENT' AND status = 'ACTIVE'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const assignments = (
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM assignments WHERE organization_id = ?`)
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const submissions = (
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM assignment_submissions WHERE organization_id = ?`)
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const graded = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignment_submissions WHERE organization_id = ? AND status = 'GRADED'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;

  return {
    organizationId: membership.organizationId,
    classrooms,
    students,
    assignments,
    submissions,
    graded,
  };
}

export function escapeCsvCell(value: unknown): string {
  let str = value === null || value === undefined ? '' : String(value);
  // Protect against spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportClassroomGradesCsv(userId: string, classroomId: string): string {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'analytics.export');
  const db = getPhase14Db();

  const rows = db
    .prepare(
      `SELECT u.name AS student_name, u.email AS student_email, a.title AS assignment_title,
              s.status, s.score, s.maximum_score, s.submitted_at, s.graded_at
       FROM assignment_submissions s
       JOIN auth_users u ON u.id = s.student_user_id
       JOIN assignments a ON a.id = s.assignment_id
       WHERE s.classroom_id = ? AND s.organization_id = ?
       ORDER BY a.title ASC, u.name ASC
       LIMIT 1000`
    )
    .all(classroomId, access.organizationId) as Array<Record<string, unknown>>;

  const header = [
    'Student Name',
    'Student Email',
    'Assignment',
    'Status',
    'Score',
    'Maximum Score',
    'Submitted At',
    'Graded At',
  ].join(',');

  const lines = rows.map((r) =>
    [
      escapeCsvCell(r.student_name),
      escapeCsvCell(r.student_email),
      escapeCsvCell(r.assignment_title),
      escapeCsvCell(r.status),
      escapeCsvCell(r.score ?? ''),
      escapeCsvCell(r.maximum_score),
      escapeCsvCell(r.submitted_at),
      escapeCsvCell(r.graded_at ?? ''),
    ].join(',')
  );

  return [header, ...lines].join('\n');
}
