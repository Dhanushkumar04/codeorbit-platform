import { beforeEach, describe, expect, it } from 'vitest';
import { resetPhase14DbForTests } from '@/lib/phase14/db';
import {
  AuthError,
  getAuthenticatedUserFromToken,
  loginUser,
  logoutSessionToken,
  registerUser,
  requestPasswordReset,
  resetPasswordWithToken,
  setAccountStatusForAdmin,
} from '@/lib/auth/authService';
import {
  acceptInvitation,
  createInvitation,
  createOrganization,
  getOrganizationDashboard,
  listOrganizationMembers,
  removeOrganizationMember,
  revokeInvitation,
} from '@/lib/institutions/organizationService';
import {
  createClassroom,
  getClassroomDetail,
  joinClassroomByCode,
  listClassroomRoster,
  rotateClassroomJoinCode,
} from '@/lib/institutions/classroomService';
import {
  createAssignment,
  escapeCsvCell,
  exportClassroomGradesCsv,
  getAssignmentDetail,
  getClassroomAnalytics,
  getOrganizationAnalytics,
  getSubmissionById,
  gradeSubmission,
  submitAssignment,
  updateAssignment,
} from '@/lib/institutions/assignmentService';
import { listAuditLogsForOrganization } from '@/lib/institutions/auditService';

describe('Phase 14 — Authentication, RBAC, Multi-Tenancy & Security', () => {
  beforeEach(() => {
    resetPhase14DbForTests();
  });

  it('enforces registration, login, logout, single-use password reset, and disabled account lockout', () => {
    const reg = registerUser({
      name: 'Alice Educator',
      email: 'alice@school.edu',
      password: 'Password123!',
    });
    expect(reg.user.platformRole).toBe('USER');
    expect(getAuthenticatedUserFromToken(reg.rawSessionToken)?.id).toBe(reg.user.id);

    expect(() =>
      registerUser({ name: 'Dup', email: 'ALICE@school.edu', password: 'Password123!' })
    ).toThrowError(AuthError);

    expect(() =>
      loginUser({ email: 'alice@school.edu', password: 'WrongPassword' })
    ).toThrowError(AuthError);

    logoutSessionToken(reg.rawSessionToken);
    expect(getAuthenticatedUserFromToken(reg.rawSessionToken)).toBeNull();

    const { devResetToken } = requestPasswordReset('alice@school.edu');
    expect(devResetToken).toBeTruthy();
    resetPasswordWithToken(devResetToken!, 'NewPassword456!');
    // Single-use token must fail on reuse
    expect(() => resetPasswordWithToken(devResetToken!, 'Another789!')).toThrowError(AuthError);

    const loggedIn = loginUser({ email: 'alice@school.edu', password: 'NewPassword456!' });
    expect(loggedIn.user.id).toBe(reg.user.id);

    setAccountStatusForAdmin(reg.user.id, 'DISABLED');
    expect(getAuthenticatedUserFromToken(loggedIn.rawSessionToken)).toBeNull();
  });

  it('enforces cross-tenant isolation and IDOR protection between Organization A and Organization B', () => {
    const ownerA = registerUser({ name: 'Owner A', email: 'ownera@orga.edu', password: 'Password123!' }).user;
    const ownerB = registerUser({ name: 'Owner B', email: 'ownerb@orgb.edu', password: 'Password123!' }).user;
    const studentA = registerUser({ name: 'Student A', email: 'studa@orga.edu', password: 'Password123!' }).user;
    const studentA2 = registerUser({ name: 'Student A2', email: 'studa2@orga.edu', password: 'Password123!' }).user;

    const orgA = createOrganization(ownerA.id, { name: 'Org A', slug: 'org-a' });
    const orgB = createOrganization(ownerB.id, { name: 'Org B', slug: 'org-b' });

    const classA = createClassroom(ownerA.id, orgA.id, { name: 'CS101-A' });
    const classB = createClassroom(ownerB.id, orgB.id, { name: 'CS101-B' });

    const { joinCode: codeA } = rotateClassroomJoinCode(ownerA.id, classA.id);
    joinClassroomByCode(studentA.id, codeA);
    joinClassroomByCode(studentA2.id, codeA);

    // Duplicate enrollment blocked
    expect(() => joinClassroomByCode(studentA.id, codeA)).toThrowError(AuthError);

    // Cross-tenant IDOR checks: Owner A cannot access Org B resources
    expect(() => getOrganizationDashboard(ownerA.id, orgB.id)).toThrowError(AuthError);
    expect(() => listOrganizationMembers(ownerA.id, orgB.id)).toThrowError(AuthError);
    expect(() => getClassroomDetail(ownerA.id, classB.id)).toThrowError(AuthError);
    expect(() => listClassroomRoster(ownerA.id, classB.id)).toThrowError(AuthError);
    expect(() => getClassroomAnalytics(ownerA.id, classB.id)).toThrowError(AuthError);
    expect(() => getOrganizationAnalytics(ownerA.id, orgB.id)).toThrowError(AuthError);
    expect(() => listAuditLogsForOrganization(ownerA.id, orgB.id)).toThrowError(AuthError);

    // RBAC: Student A cannot create classrooms, publish assignments, or read audit logs
    expect(() => createClassroom(studentA.id, orgA.id, { name: 'Hack' })).toThrowError(AuthError);
    expect(() => listAuditLogsForOrganization(studentA.id, orgA.id)).toThrowError(AuthError);

    // Assignment lifecycle + hidden draft + student submission isolation + grading
    const draft = createAssignment(ownerA.id, classA.id, {
      title: 'Binary Search Lab',
      assignmentType: 'CUSTOM',
      maximumScore: 100,
    });
    expect(() => getAssignmentDetail(studentA.id, draft.id)).toThrowError(AuthError);

    const published = updateAssignment(ownerA.id, draft.id, { status: 'PUBLISHED' });
    expect(published.status).toBe('PUBLISHED');

    const sub = submitAssignment(studentA.id, published.id, {
      submissionType: 'TEXT',
      submissionPayload: '=CMD|calc',
    });

    // Student A2 cannot read Student A's submission
    expect(() => getSubmissionById(studentA2.id, sub.id)).toThrowError(AuthError);

    // Student A cannot grade their own submission
    expect(() =>
      gradeSubmission(studentA.id, sub.id, { score: 100, feedback: 'self', status: 'GRADED' })
    ).toThrowError(AuthError);

    // Score > maxScore rejected
    expect(() =>
      gradeSubmission(ownerA.id, sub.id, { score: 150, feedback: 'too high', status: 'GRADED' })
    ).toThrowError(AuthError);

    const graded = gradeSubmission(ownerA.id, sub.id, {
      score: 95,
      feedback: 'Well done!',
      status: 'GRADED',
    });
    expect(graded.score).toBe(95);

    // CSV formula injection protection & cross-tenant export protection
    expect(() => exportClassroomGradesCsv(ownerB.id, classA.id)).toThrowError(AuthError);
    const csv = exportClassroomGradesCsv(ownerA.id, classA.id);
    expect(csv).toContain('Binary Search Lab');
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
  });

  it('enforces invitation email binding, single-use, revocation, and immediate access loss on removal', () => {
    const owner = registerUser({ name: 'Owner', email: 'owner@inst.edu', password: 'Password123!' }).user;
    const educator = registerUser({ name: 'Edu', email: 'edu@inst.edu', password: 'Password123!' }).user;
    const other = registerUser({ name: 'Other', email: 'other@inst.edu', password: 'Password123!' }).user;

    const org = createOrganization(owner.id, { name: 'Inst', slug: 'inst-1' });
    const inv = createInvitation(owner.id, org.id, { email: 'edu@inst.edu', role: 'EDUCATOR' });

    // Wrong email cannot accept
    expect(() => acceptInvitation(other, inv.devInvitationToken!)).toThrowError(AuthError);

    // Correct email accepts
    const accepted = acceptInvitation(educator, inv.devInvitationToken!);
    expect(accepted.role).toBe('EDUCATOR');

    // Reuse fails
    expect(() => acceptInvitation(educator, inv.devInvitationToken!)).toThrowError(AuthError);

    // Removal revokes access immediately
    removeOrganizationMember(owner.id, org.id, educator.id);
    expect(() => getOrganizationDashboard(educator.id, org.id)).toThrowError(AuthError);

    // Revoked invitation cannot be accepted
    const inv2 = createInvitation(owner.id, org.id, { email: 'other@inst.edu', role: 'STUDENT' });
    revokeInvitation(owner.id, org.id, inv2.invitation.id);
    expect(() => acceptInvitation(other, inv2.devInvitationToken!)).toThrowError(AuthError);
  });
});
