import { NextRequest, NextResponse } from 'next/server';
import {
  OrgRole,
  OrgStatus,
  Permission,
  PublicUser,
} from '@codeorbit/shared';
import {
  AuthError,
  getAuthenticatedUserFromRequest,
} from '@/lib/auth/authService';
import { getPhase14Db } from '@/lib/phase14/db';

const ROLE_PERMISSIONS: Record<OrgRole, ReadonlySet<Permission>> = {
  OWNER: new Set<Permission>([
    'organization.read',
    'organization.update',
    'organization.delete',
    'organization.settings.manage',
    'members.read',
    'members.invite',
    'members.remove',
    'members.role.update',
    'classrooms.create',
    'classrooms.read',
    'classrooms.update',
    'classrooms.delete',
    'classrooms.members.manage',
    'assignments.create',
    'assignments.read',
    'assignments.update',
    'assignments.publish',
    'assignments.delete',
    'assignments.grade',
    'submissions.read.own',
    'submissions.read.class',
    'submissions.create',
    'submissions.update.own',
    'submissions.grade',
    'analytics.read.own',
    'analytics.read.class',
    'analytics.read.organization',
    'analytics.export',
    'audit.read',
  ]),
  ADMIN: new Set<Permission>([
    'organization.read',
    'organization.update',
    'organization.settings.manage',
    'members.read',
    'members.invite',
    'members.remove',
    'members.role.update',
    'classrooms.create',
    'classrooms.read',
    'classrooms.update',
    'classrooms.delete',
    'classrooms.members.manage',
    'assignments.create',
    'assignments.read',
    'assignments.update',
    'assignments.publish',
    'assignments.delete',
    'assignments.grade',
    'submissions.read.own',
    'submissions.read.class',
    'submissions.create',
    'submissions.update.own',
    'submissions.grade',
    'analytics.read.own',
    'analytics.read.class',
    'analytics.read.organization',
    'analytics.export',
    'audit.read',
  ]),
  EDUCATOR: new Set<Permission>([
    'organization.read',
    'members.read',
    'classrooms.create',
    'classrooms.read',
    'classrooms.update',
    'classrooms.members.manage',
    'assignments.create',
    'assignments.read',
    'assignments.update',
    'assignments.publish',
    'assignments.delete',
    'assignments.grade',
    'submissions.read.own',
    'submissions.read.class',
    'submissions.create',
    'submissions.update.own',
    'submissions.grade',
    'analytics.read.own',
    'analytics.read.class',
    'analytics.export',
  ]),
  TEACHING_ASSISTANT: new Set<Permission>([
    'organization.read',
    'classrooms.read',
    'assignments.read',
    'assignments.grade',
    'submissions.read.own',
    'submissions.read.class',
    'submissions.create',
    'submissions.update.own',
    'submissions.grade',
    'analytics.read.own',
    'analytics.read.class',
  ]),
  STUDENT: new Set<Permission>([
    'organization.read',
    'classrooms.read',
    'assignments.read',
    'submissions.read.own',
    'submissions.create',
    'submissions.update.own',
    'analytics.read.own',
  ]),
};

export function hasPermission(role: OrgRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

export function requireAuthenticatedUser(req: NextRequest): PublicUser {
  const user = getAuthenticatedUserFromRequest(req);
  if (!user) {
    throw new AuthError('UNAUTHENTICATED', 'Authentication required.', 401);
  }
  return user;
}

export interface MembershipContext {
  organizationId: string;
  organizationSlug: string;
  organizationStatus: OrgStatus;
  userId: string;
  role: OrgRole;
}

export function getOrganizationMembership(
  userId: string,
  organizationIdOrSlug: string
): MembershipContext | null {
  const db = getPhase14Db();
  const row = db
    .prepare(
      `SELECT m.organization_id, o.slug, o.status AS org_status, m.user_id, m.role
       FROM organization_memberships m
       JOIN organizations o ON o.id = m.organization_id
       WHERE m.user_id = ? AND m.status = 'ACTIVE' AND (o.id = ? OR o.slug = ?)`
    )
    .get(userId, organizationIdOrSlug, organizationIdOrSlug) as
    | {
        organization_id: string;
        slug: string;
        org_status: OrgStatus;
        user_id: string;
        role: OrgRole;
      }
    | undefined;

  if (!row) return null;
  return {
    organizationId: row.organization_id,
    organizationSlug: row.slug,
    organizationStatus: row.org_status,
    userId: row.user_id,
    role: row.role,
  };
}

export function requireOrganizationMembership(
  userId: string,
  organizationIdOrSlug: string,
  options?: { allowSuspendedForAdmin?: boolean }
): MembershipContext {
  const membership = getOrganizationMembership(userId, organizationIdOrSlug);
  if (!membership) {
    throw new AuthError('FORBIDDEN', 'You do not have access to this organization.', 403);
  }
  if (membership.organizationStatus !== 'ACTIVE') {
    const isOwnerOrAdmin = membership.role === 'OWNER' || membership.role === 'ADMIN';
    if (!(options?.allowSuspendedForAdmin && isOwnerOrAdmin)) {
      throw new AuthError(
        'ORGANIZATION_INACTIVE',
        `Organization is currently ${membership.organizationStatus.toLowerCase()}.`,
        403
      );
    }
  }
  return membership;
}

export function requirePermission(
  userId: string,
  organizationIdOrSlug: string,
  permission: Permission,
  options?: { allowSuspendedForAdmin?: boolean }
): MembershipContext {
  const membership = requireOrganizationMembership(userId, organizationIdOrSlug, options);
  if (!hasPermission(membership.role, permission)) {
    throw new AuthError('FORBIDDEN', `Missing required permission: ${permission}`, 403);
  }
  return membership;
}

export interface ClassroomAccessContext {
  membership: MembershipContext;
  classroomId: string;
  organizationId: string;
  educatorUserId: string;
  classroomRole: 'OWNER' | 'ADMIN' | 'EDUCATOR' | 'TEACHING_ASSISTANT' | 'STUDENT';
}

export function requireClassroomAccess(
  userId: string,
  classroomId: string,
  options?: { requireStaff?: boolean }
): ClassroomAccessContext {
  const db = getPhase14Db();
  const classroom = db
    .prepare(`SELECT id, organization_id, educator_user_id FROM classrooms WHERE id = ?`)
    .get(classroomId) as
    | { id: string; organization_id: string; educator_user_id: string }
    | undefined;

  if (!classroom) {
    throw new AuthError('NOT_FOUND', 'Classroom not found.', 404);
  }

  const membership = requireOrganizationMembership(userId, classroom.organization_id);

  // Org OWNER and ADMIN have full classroom access within their own organization
  if (membership.role === 'OWNER' || membership.role === 'ADMIN') {
    return {
      membership,
      classroomId: classroom.id,
      organizationId: classroom.organization_id,
      educatorUserId: classroom.educator_user_id,
      classroomRole: membership.role,
    };
  }

  // Primary educator of the classroom
  if (classroom.educator_user_id === userId && membership.role === 'EDUCATOR') {
    return {
      membership,
      classroomId: classroom.id,
      organizationId: classroom.organization_id,
      educatorUserId: classroom.educator_user_id,
      classroomRole: 'EDUCATOR',
    };
  }

  // Explicit classroom membership check
  const cm = db
    .prepare(
      `SELECT classroom_role FROM classroom_memberships
       WHERE classroom_id = ? AND organization_id = ? AND user_id = ? AND status = 'ACTIVE'`
    )
    .get(classroom.id, classroom.organization_id, userId) as
    | { classroom_role: 'EDUCATOR' | 'TEACHING_ASSISTANT' | 'STUDENT' }
    | undefined;

  if (!cm) {
    throw new AuthError('FORBIDDEN', 'You are not enrolled in this classroom.', 403);
  }

  if (options?.requireStaff && cm.classroom_role === 'STUDENT') {
    throw new AuthError('FORBIDDEN', 'Educator or assistant access required.', 403);
  }

  return {
    membership,
    classroomId: classroom.id,
    organizationId: classroom.organization_id,
    educatorUserId: classroom.educator_user_id,
    classroomRole: cm.classroom_role,
  };
}

export function requireSubmissionAccess(
  userId: string,
  submissionId: string,
  options?: { requireGrader?: boolean }
): {
  classroomAccess: ClassroomAccessContext;
  submission: {
    id: string;
    organizationId: string;
    assignmentId: string;
    classroomId: string;
    studentUserId: string;
  };
} {
  const db = getPhase14Db();
  const sub = db
    .prepare(
      `SELECT id, organization_id, assignment_id, classroom_id, student_user_id
       FROM assignment_submissions WHERE id = ?`
    )
    .get(submissionId) as
    | {
        id: string;
        organization_id: string;
        assignment_id: string;
        classroom_id: string;
        student_user_id: string;
      }
    | undefined;

  if (!sub) {
    throw new AuthError('NOT_FOUND', 'Submission not found.', 404);
  }

  const classroomAccess = requireClassroomAccess(userId, sub.classroom_id, {
    requireStaff: options?.requireGrader,
  });

  if (
    classroomAccess.classroomRole === 'STUDENT' &&
    sub.student_user_id !== userId
  ) {
    throw new AuthError('FORBIDDEN', 'Cannot access another student’s submission.', 403);
  }

  return {
    classroomAccess,
    submission: {
      id: sub.id,
      organizationId: sub.organization_id,
      assignmentId: sub.assignment_id,
      classroomId: sub.classroom_id,
      studentUserId: sub.student_user_id,
    },
  };
}

export function toAuthErrorResponse(err: unknown): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.statusCode });
  }
  return NextResponse.json({ error: 'Internal server error.', code: 'INTERNAL_ERROR' }, { status: 500 });
}
