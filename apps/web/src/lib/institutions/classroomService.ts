import crypto from 'node:crypto';
import { ClassroomMemberRecord, ClassroomRecord } from '@codeorbit/shared';
import {
  AuthError,
  enforceRateLimit,
  hashOpaqueToken,
} from '@/lib/auth/authService';
import {
  requireClassroomAccess,
  requireOrganizationMembership,
  requirePermission,
} from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/institutions/auditService';
import { getPhase14Db } from '@/lib/phase14/db';

interface ClassroomRow {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  educator_user_id: string;
  educator_name?: string;
  status: 'ACTIVE' | 'ARCHIVED';
  join_code_expires_at: string | null;
  student_count?: number;
  assignment_count?: number;
  created_at: string;
  updated_at: string;
}

function mapClassroom(row: ClassroomRow): ClassroomRecord {
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    description: row.description,
    educatorUserId: row.educator_user_id,
    educatorName: row.educator_name,
    status: row.status,
    joinCodeExpiresAt: row.join_code_expires_at,
    studentCount: row.student_count,
    assignmentCount: row.assignment_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createClassroom(
  actorUserId: string,
  orgIdOrSlug: string,
  input: { name: string; description?: string }
): ClassroomRecord {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'classrooms.create');
  const db = getPhase14Db();
  const id = `cls_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO classrooms
       (id, organization_id, name, description, educator_user_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`
    ).run(id, membership.organizationId, input.name.trim(), input.description ?? '', actorUserId, now, now);

    db.prepare(
      `INSERT INTO classroom_memberships
       (id, organization_id, classroom_id, user_id, classroom_role, status, joined_at, created_at)
       VALUES (?, ?, ?, ?, 'EDUCATOR', 'ACTIVE', ?, ?)`
    ).run(`cm_${crypto.randomBytes(8).toString('hex')}`, membership.organizationId, id, actorUserId, now, now);

    recordAuditLog({
      organizationId: membership.organizationId,
      actorUserId,
      action: 'classroom.created',
      resourceType: 'classroom',
      resourceId: id,
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getClassroomDetail(actorUserId, id);
}

export function listClassroomsForUser(
  userId: string,
  orgIdOrSlug: string
): ClassroomRecord[] {
  const membership = requireOrganizationMembership(userId, orgIdOrSlug);
  const db = getPhase14Db();

  const isOrgAdmin = membership.role === 'OWNER' || membership.role === 'ADMIN';
  const rows = isOrgAdmin
    ? (db
        .prepare(
          `SELECT c.*, u.name AS educator_name,
                  (SELECT COUNT(*) FROM classroom_memberships cm WHERE cm.classroom_id = c.id AND cm.classroom_role = 'STUDENT' AND cm.status = 'ACTIVE') AS student_count,
                  (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id AND a.status = 'PUBLISHED') AS assignment_count
           FROM classrooms c
           JOIN auth_users u ON u.id = c.educator_user_id
           WHERE c.organization_id = ?
           ORDER BY c.created_at DESC`
        )
        .all(membership.organizationId) as unknown as ClassroomRow[])
    : (db
        .prepare(
          `SELECT DISTINCT c.*, u.name AS educator_name,
                  (SELECT COUNT(*) FROM classroom_memberships cm2 WHERE cm2.classroom_id = c.id AND cm2.classroom_role = 'STUDENT' AND cm2.status = 'ACTIVE') AS student_count,
                  (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id AND a.status = 'PUBLISHED') AS assignment_count
           FROM classrooms c
           JOIN auth_users u ON u.id = c.educator_user_id
           LEFT JOIN classroom_memberships cm ON cm.classroom_id = c.id AND cm.user_id = ? AND cm.status = 'ACTIVE'
           WHERE c.organization_id = ? AND (c.educator_user_id = ? OR cm.id IS NOT NULL)
           ORDER BY c.created_at DESC`
        )
        .all(userId, membership.organizationId, userId) as unknown as ClassroomRow[]);

  return rows.map(mapClassroom);
}

export function getClassroomDetail(userId: string, classroomId: string): ClassroomRecord {
  const access = requireClassroomAccess(userId, classroomId);
  const db = getPhase14Db();
  const row = db
    .prepare(
      `SELECT c.*, u.name AS educator_name,
              (SELECT COUNT(*) FROM classroom_memberships cm WHERE cm.classroom_id = c.id AND cm.classroom_role = 'STUDENT' AND cm.status = 'ACTIVE') AS student_count,
              (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id AND a.status = 'PUBLISHED') AS assignment_count
       FROM classrooms c
       JOIN auth_users u ON u.id = c.educator_user_id
       WHERE c.id = ? AND c.organization_id = ?`
    )
    .get(access.classroomId, access.organizationId) as unknown as ClassroomRow;

  return mapClassroom(row);
}

export function updateClassroom(
  userId: string,
  classroomId: string,
  input: { name?: string; description?: string; status?: 'ACTIVE' | 'ARCHIVED' }
): ClassroomRecord {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'classrooms.update');
  const db = getPhase14Db();
  const row = db
    .prepare(`SELECT * FROM classrooms WHERE id = ? AND organization_id = ?`)
    .get(classroomId, access.organizationId) as unknown as ClassroomRow;

  db.prepare(
    `UPDATE classrooms SET name = ?, description = ?, status = ?, updated_at = ? WHERE id = ? AND organization_id = ?`
  ).run(
    input.name?.trim() ?? row.name,
    input.description ?? row.description,
    input.status ?? row.status,
    new Date().toISOString(),
    classroomId,
    access.organizationId
  );

  recordAuditLog({
    organizationId: access.organizationId,
    actorUserId: userId,
    action: 'classroom.updated',
    resourceType: 'classroom',
    resourceId: classroomId,
    metadata: { status: input.status ?? row.status },
  });

  return getClassroomDetail(userId, classroomId);
}

export function rotateClassroomJoinCode(
  userId: string,
  classroomId: string
): { joinCode: string; expiresAt: string } {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'classrooms.members.manage');

  const rawCode = `CO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const codeHash = hashOpaqueToken(rawCode);
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const db = getPhase14Db();
  db.prepare(
    `UPDATE classrooms SET join_code_hash = ?, join_code_expires_at = ?, updated_at = ? WHERE id = ? AND organization_id = ?`
  ).run(codeHash, expiresAt, new Date().toISOString(), classroomId, access.organizationId);

  recordAuditLog({
    organizationId: access.organizationId,
    actorUserId: userId,
    action: 'classroom.join_code_rotated',
    resourceType: 'classroom',
    resourceId: classroomId,
  });

  return { joinCode: rawCode, expiresAt };
}

export function joinClassroomByCode(
  userId: string,
  rawCode: string
): { classroomId: string; organizationId: string } {
  enforceRateLimit(`join_code:${userId}`, 15);
  const db = getPhase14Db();
  const codeHash = hashOpaqueToken(rawCode.trim().toUpperCase());
  const classroom = db
    .prepare(
      `SELECT c.id, c.organization_id, c.status, c.join_code_expires_at, o.status AS org_status
       FROM classrooms c
       JOIN organizations o ON o.id = c.organization_id
       WHERE c.join_code_hash = ?`
    )
    .get(codeHash) as
    | {
        id: string;
        organization_id: string;
        status: string;
        join_code_expires_at: string | null;
        org_status: string;
      }
    | undefined;

  if (!classroom || classroom.status !== 'ACTIVE' || classroom.org_status !== 'ACTIVE') {
    throw new AuthError('INVALID_JOIN_CODE', 'Classroom join code is invalid or inactive.', 400);
  }
  if (
    classroom.join_code_expires_at &&
    new Date(classroom.join_code_expires_at).getTime() <= Date.now()
  ) {
    throw new AuthError('JOIN_CODE_EXPIRED', 'Classroom join code has expired.', 400);
  }

  const existingMember = db
    .prepare(
      `SELECT id FROM classroom_memberships WHERE classroom_id = ? AND user_id = ? AND status = 'ACTIVE'`
    )
    .get(classroom.id, userId);
  if (existingMember) {
    throw new AuthError('ALREADY_ENROLLED', 'You are already enrolled in this classroom.', 409);
  }

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    // Ensure org membership exists ONLY as minimum STUDENT role if not already an org member
    db.prepare(
      `INSERT INTO organization_memberships
       (id, organization_id, user_id, role, status, joined_at, created_at, updated_at)
       VALUES (?, ?, ?, 'STUDENT', 'ACTIVE', ?, ?, ?)
       ON CONFLICT(organization_id, user_id) DO NOTHING`
    ).run(`mem_${crypto.randomBytes(8).toString('hex')}`, classroom.organization_id, userId, now, now, now);

    db.prepare(
      `INSERT INTO classroom_memberships
       (id, organization_id, classroom_id, user_id, classroom_role, status, joined_at, created_at)
       VALUES (?, ?, ?, ?, 'STUDENT', 'ACTIVE', ?, ?)
       ON CONFLICT(classroom_id, user_id) DO UPDATE SET status = 'ACTIVE', classroom_role = 'STUDENT'`
    ).run(
      `cm_${crypto.randomBytes(8).toString('hex')}`,
      classroom.organization_id,
      classroom.id,
      userId,
      now,
      now
    );

    recordAuditLog({
      organizationId: classroom.organization_id,
      actorUserId: userId,
      action: 'classroom.joined_by_code',
      resourceType: 'classroom',
      resourceId: classroom.id,
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return { classroomId: classroom.id, organizationId: classroom.organization_id };
}

export function listClassroomRoster(
  userId: string,
  classroomId: string,
  options?: { search?: string; limit?: number; offset?: number }
): ClassroomMemberRecord[] {
  const access = requireClassroomAccess(userId, classroomId);
  const db = getPhase14Db();
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const offset = Math.max(options?.offset ?? 0, 0);
  const search = options?.search?.trim();

  const rows = search
    ? (db
        .prepare(
          `SELECT cm.*, u.name AS user_name, u.email AS user_email
           FROM classroom_memberships cm
           JOIN auth_users u ON u.id = cm.user_id
           WHERE cm.classroom_id = ? AND cm.organization_id = ? AND cm.status = 'ACTIVE'
             AND (u.name LIKE ? OR u.email LIKE ?)
           ORDER BY cm.joined_at ASC
           LIMIT ? OFFSET ?`
        )
        .all(
          access.classroomId,
          access.organizationId,
          `%${search}%`,
          `%${search}%`,
          limit,
          offset
        ) as unknown as Array<{
        id: string;
        organization_id: string;
        classroom_id: string;
        user_id: string;
        user_name: string;
        user_email: string;
        classroom_role: 'EDUCATOR' | 'TEACHING_ASSISTANT' | 'STUDENT';
        status: 'ACTIVE' | 'REMOVED';
        joined_at: string;
      }>)
    : (db
        .prepare(
          `SELECT cm.*, u.name AS user_name, u.email AS user_email
           FROM classroom_memberships cm
           JOIN auth_users u ON u.id = cm.user_id
           WHERE cm.classroom_id = ? AND cm.organization_id = ? AND cm.status = 'ACTIVE'
           ORDER BY cm.joined_at ASC
           LIMIT ? OFFSET ?`
        )
        .all(access.classroomId, access.organizationId, limit, offset) as unknown as Array<{
        id: string;
        organization_id: string;
        classroom_id: string;
        user_id: string;
        user_name: string;
        user_email: string;
        classroom_role: 'EDUCATOR' | 'TEACHING_ASSISTANT' | 'STUDENT';
        status: 'ACTIVE' | 'REMOVED';
        joined_at: string;
      }>);

  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    classroomId: r.classroom_id,
    userId: r.user_id,
    userName: r.user_name,
    userEmail: r.user_email,
    classroomRole: r.classroom_role,
    status: r.status,
    joinedAt: r.joined_at,
  }));
}

export function removeClassroomMember(
  userId: string,
  classroomId: string,
  targetUserId: string
): void {
  const access = requireClassroomAccess(userId, classroomId, { requireStaff: true });
  requirePermission(userId, access.organizationId, 'classrooms.members.manage');
  if (targetUserId === access.educatorUserId) {
    throw new AuthError('FORBIDDEN', 'Cannot remove the primary classroom educator.', 403);
  }
  const db = getPhase14Db();
  db.prepare(
    `UPDATE classroom_memberships SET status = 'REMOVED' WHERE classroom_id = ? AND organization_id = ? AND user_id = ?`
  ).run(classroomId, access.organizationId, targetUserId);
}
