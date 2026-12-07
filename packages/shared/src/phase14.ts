import { z } from 'zod';

export const PLATFORM_ROLES = ['USER', 'SUPER_ADMIN'] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const ACCOUNT_STATUSES = ['ACTIVE', 'DISABLED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const ORG_ROLES = [
  'OWNER',
  'ADMIN',
  'EDUCATOR',
  'TEACHING_ASSISTANT',
  'STUDENT',
] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

export const ORG_STATUSES = ['ACTIVE', 'SUSPENDED', 'ARCHIVED'] as const;
export type OrgStatus = (typeof ORG_STATUSES)[number];

export const PERMISSIONS = [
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
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  platformRole: PlatformRole;
  accountStatus: AccountStatus;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: OrgStatus;
  aiTutorEnabled: boolean;
  aiLabEnabled: boolean;
  sensaiEnabled: boolean;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMembershipRecord {
  id: string;
  organizationId: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  role: OrgRole;
  status: 'ACTIVE' | 'REMOVED';
  joinedAt: string;
}

export interface InvitationRecord {
  id: string;
  organizationId: string;
  invitedEmail: string;
  role: Exclude<OrgRole, 'OWNER'>;
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
  invitedByUserId: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface ClassroomRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  educatorUserId: string;
  educatorName?: string;
  status: 'ACTIVE' | 'ARCHIVED';
  joinCodeExpiresAt: string | null;
  studentCount?: number;
  assignmentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClassroomMemberRecord {
  id: string;
  organizationId: string;
  classroomId: string;
  userId: string;
  userName: string;
  userEmail: string;
  classroomRole: 'EDUCATOR' | 'TEACHING_ASSISTANT' | 'STUDENT';
  status: 'ACTIVE' | 'REMOVED';
  joinedAt: string;
}

export const ASSIGNMENT_TYPES = [
  'TUTORIAL',
  'COURSE',
  'CHALLENGE',
  'ASSESSMENT',
  'PROJECT',
  'CUSTOM',
] as const;
export type AssignmentType = (typeof ASSIGNMENT_TYPES)[number];

export const ASSIGNMENT_STATUSES = ['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export interface AssignmentRecord {
  id: string;
  organizationId: string;
  classroomId: string;
  title: string;
  description: string;
  assignmentType: AssignmentType;
  resourceType: string | null;
  resourceId: string | null;
  customInstructions: string;
  status: AssignmentStatus;
  maximumScore: number;
  dueAt: string | null;
  dueTimezone: string;
  allowLateSubmissions: boolean;
  allowResubmissions: boolean;
  createdByUserId: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InstitutionalSubmissionRecord {
  id: string;
  organizationId: string;
  assignmentId: string;
  classroomId: string;
  studentUserId: string;
  studentName?: string;
  submissionType: string;
  submissionPayload: string;
  version: number;
  status: 'SUBMITTED' | 'GRADED' | 'RETURNED';
  score: number | null;
  maximumScore: number;
  feedback: string | null;
  gradedByUserId: string | null;
  gradedAt: string | null;
  submittedAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  organizationId: string | null;
  actorUserId: string;
  actorName?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// ============================================================================
// Zod Schemas
// ============================================================================

export const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});

export const LoginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email().max(160),
});

export const ResetPasswordSchema = z.object({
  token: z.string().trim().min(10).max(200),
  newPassword: z.string().min(8).max(128),
});

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export const CreateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{3,50}$/, 'Slug must be 3-50 lowercase letters, numbers, or hyphens.'),
  description: z.string().trim().max(500).default(''),
});

export const UpdateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(ORG_STATUSES).optional(),
  aiTutorEnabled: z.boolean().optional(),
  aiLabEnabled: z.boolean().optional(),
  sensaiEnabled: z.boolean().optional(),
});

export const INVITABLE_ORG_ROLES = [
  'ADMIN',
  'EDUCATOR',
  'TEACHING_ASSISTANT',
  'STUDENT',
] as const;

export const CreateInvitationSchema = z.object({
  email: z.string().trim().email().max(160),
  role: z.enum(INVITABLE_ORG_ROLES),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export const AcceptInvitationSchema = z.object({
  token: z.string().trim().min(10).max(200),
});

export const UpdateMemberRoleSchema = z.object({
  role: z.enum(INVITABLE_ORG_ROLES),
});

export const CreateClassroomSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(''),
});

export const UpdateClassroomSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(['ACTIVE', 'ARCHIVED']).optional(),
});

export const JoinClassroomByCodeSchema = z.object({
  code: z.string().trim().min(4).max(32),
});

export const CreateAssignmentSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(2000).default(''),
  assignmentType: z.enum(ASSIGNMENT_TYPES),
  resourceType: z.string().trim().max(60).nullable().optional(),
  resourceId: z.string().trim().max(120).nullable().optional(),
  customInstructions: z.string().trim().max(5000).default(''),
  maximumScore: z.number().int().min(1).max(1000).default(100),
  dueAt: z.string().datetime().nullable().optional(),
  dueTimezone: z.string().trim().max(64).default('UTC'),
  allowLateSubmissions: z.boolean().default(true),
  allowResubmissions: z.boolean().default(true),
});

export const UpdateAssignmentSchema = CreateAssignmentSchema.partial().extend({
  status: z.enum(ASSIGNMENT_STATUSES).optional(),
});

export const CreateSubmissionSchema = z.object({
  submissionType: z.enum(['TEXT', 'CHALLENGE', 'ASSESSMENT', 'PROJECT', 'URL', 'COMPLETION']).default('TEXT'),
  submissionPayload: z.string().trim().min(1).max(20000),
});

export const GradeSubmissionSchema = z.object({
  score: z.number().min(0).max(1000),
  feedback: z.string().trim().max(4000).default(''),
  status: z.enum(['GRADED', 'RETURNED']).default('GRADED'),
});
