import crypto from 'node:crypto';
import {
  InvitationRecord,
  OrganizationMembershipRecord,
  OrganizationRecord,
  OrgRole,
  OrgStatus,
  PublicUser,
} from '@codeorbit/shared';
import { AuthError, hashOpaqueToken, normalizeEmail } from '@/lib/auth/authService';
import { hasPermission, requirePermission } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/institutions/auditService';
import { getPhase14Db } from '@/lib/phase14/db';

interface OrgRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: OrgStatus;
  ai_tutor_enabled: number;
  ai_lab_enabled: number;
  sensai_enabled: number;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

function mapOrg(row: OrgRow): OrganizationRecord {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    status: row.status,
    aiTutorEnabled: Boolean(row.ai_tutor_enabled),
    aiLabEnabled: Boolean(row.ai_lab_enabled),
    sensaiEnabled: Boolean(row.sensai_enabled),
    createdByUserId: row.created_by_user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createOrganization(
  userId: string,
  input: { name: string; slug: string; description?: string }
): OrganizationRecord {
  const db = getPhase14Db();
  const slug = input.slug.trim().toLowerCase();
  const existing = db.prepare(`SELECT id FROM organizations WHERE slug = ?`).get(slug);
  if (existing) {
    throw new AuthError('SLUG_TAKEN', 'An organization with this slug already exists.', 409);
  }

  const orgId = `org_${crypto.randomBytes(8).toString('hex')}`;
  const memId = `mem_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO organizations
       (id, name, slug, description, status, created_by_user_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, ?)`
    ).run(orgId, input.name.trim(), slug, input.description ?? '', userId, now, now);

    db.prepare(
      `INSERT INTO organization_memberships
       (id, organization_id, user_id, role, status, joined_at, created_at, updated_at)
       VALUES (?, ?, ?, 'OWNER', 'ACTIVE', ?, ?, ?)`
    ).run(memId, orgId, userId, now, now, now);

    recordAuditLog({
      organizationId: orgId,
      actorUserId: userId,
      action: 'organization.created',
      resourceType: 'organization',
      resourceId: orgId,
      metadata: { slug },
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const row = db.prepare(`SELECT * FROM organizations WHERE id = ?`).get(orgId) as unknown as OrgRow;
  return mapOrg(row);
}

export function listOrganizationsForUser(
  userId: string
): Array<{ organization: OrganizationRecord; role: OrgRole }> {
  const db = getPhase14Db();
  const rows = db
    .prepare(
      `SELECT o.*, m.role AS user_role
       FROM organization_memberships m
       JOIN organizations o ON o.id = m.organization_id
       WHERE m.user_id = ? AND m.status = 'ACTIVE'
       ORDER BY o.created_at DESC`
    )
    .all(userId) as unknown as Array<OrgRow & { user_role: OrgRole }>;

  return rows.map((r) => ({
    organization: mapOrg(r),
    role: r.user_role,
  }));
}

export function getOrganizationDashboard(userId: string, orgIdOrSlug: string) {
  const membership = requirePermission(userId, orgIdOrSlug, 'organization.read', {
    allowSuspendedForAdmin: true,
  });
  const db = getPhase14Db();
  const orgRow = db
    .prepare(`SELECT * FROM organizations WHERE id = ?`)
    .get(membership.organizationId) as unknown as OrgRow;

  const memberCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM organization_memberships WHERE organization_id = ? AND status = 'ACTIVE'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const educatorCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM organization_memberships WHERE organization_id = ? AND status = 'ACTIVE' AND role IN ('EDUCATOR', 'OWNER', 'ADMIN')`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const studentCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM organization_memberships WHERE organization_id = ? AND status = 'ACTIVE' AND role = 'STUDENT'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const classroomCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM classrooms WHERE organization_id = ? AND status = 'ACTIVE'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;
  const activeAssignmentCount = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM assignments WHERE organization_id = ? AND status = 'PUBLISHED'`
      )
      .get(membership.organizationId) as { cnt: number }
  ).cnt;

  return {
    organization: mapOrg(orgRow),
    role: membership.role,
    canManageSettings: hasPermission(membership.role, 'organization.settings.manage'),
    canReadAudit: hasPermission(membership.role, 'audit.read'),
    stats: {
      memberCount,
      educatorCount,
      studentCount,
      classroomCount,
      activeAssignmentCount,
    },
  };
}

export function updateOrganization(
  userId: string,
  orgIdOrSlug: string,
  input: {
    name?: string;
    description?: string;
    status?: OrgStatus;
    aiTutorEnabled?: boolean;
    aiLabEnabled?: boolean;
    sensaiEnabled?: boolean;
  }
): OrganizationRecord {
  const membership = requirePermission(userId, orgIdOrSlug, 'organization.settings.manage', {
    allowSuspendedForAdmin: true,
  });
  const db = getPhase14Db();
  const row = db
    .prepare(`SELECT * FROM organizations WHERE id = ?`)
    .get(membership.organizationId) as unknown as OrgRow;

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE organizations
     SET name = ?, description = ?, status = ?, ai_tutor_enabled = ?, ai_lab_enabled = ?, sensai_enabled = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    input.name?.trim() ?? row.name,
    input.description ?? row.description,
    input.status ?? row.status,
    input.aiTutorEnabled !== undefined ? (input.aiTutorEnabled ? 1 : 0) : row.ai_tutor_enabled,
    input.aiLabEnabled !== undefined ? (input.aiLabEnabled ? 1 : 0) : row.ai_lab_enabled,
    input.sensaiEnabled !== undefined ? (input.sensaiEnabled ? 1 : 0) : row.sensai_enabled,
    now,
    membership.organizationId
  );

  recordAuditLog({
    organizationId: membership.organizationId,
    actorUserId: userId,
    action: 'organization.updated',
    resourceType: 'organization',
    resourceId: membership.organizationId,
    metadata: { status: input.status ?? row.status },
  });

  const updated = db
    .prepare(`SELECT * FROM organizations WHERE id = ?`)
    .get(membership.organizationId) as unknown as OrgRow;
  return mapOrg(updated);
}

export function listOrganizationMembers(
  userId: string,
  orgIdOrSlug: string
): OrganizationMembershipRecord[] {
  const membership = requirePermission(userId, orgIdOrSlug, 'members.read', {
    allowSuspendedForAdmin: true,
  });
  const db = getPhase14Db();
  const rows = db
    .prepare(
      `SELECT m.*, u.name AS user_name, u.email AS user_email
       FROM organization_memberships m
       JOIN auth_users u ON u.id = m.user_id
       WHERE m.organization_id = ? AND m.status = 'ACTIVE'
       ORDER BY m.joined_at ASC`
    )
    .all(membership.organizationId) as Array<{
    id: string;
    organization_id: string;
    user_id: string;
    user_name: string;
    user_email: string;
    role: OrgRole;
    status: 'ACTIVE' | 'REMOVED';
    joined_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    userId: r.user_id,
    userName: r.user_name,
    userEmail: r.user_email,
    role: r.role,
    status: r.status,
    joinedAt: r.joined_at,
  }));
}

export function updateOrganizationMemberRole(
  actorUserId: string,
  orgIdOrSlug: string,
  targetUserId: string,
  newRole: Exclude<OrgRole, 'OWNER'>
): void {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'members.role.update');
  const db = getPhase14Db();
  const target = db
    .prepare(
      `SELECT id, role FROM organization_memberships WHERE organization_id = ? AND user_id = ? AND status = 'ACTIVE'`
    )
    .get(membership.organizationId, targetUserId) as { id: string; role: OrgRole } | undefined;

  if (!target) {
    throw new AuthError('NOT_FOUND', 'Organization member not found.', 404);
  }
  if (target.role === 'OWNER') {
    throw new AuthError('FORBIDDEN', 'Cannot change the role of an organization owner.', 403);
  }

  db.prepare(`UPDATE organization_memberships SET role = ?, updated_at = ? WHERE id = ?`).run(
    newRole,
    new Date().toISOString(),
    target.id
  );

  recordAuditLog({
    organizationId: membership.organizationId,
    actorUserId,
    action: 'member.role_updated',
    resourceType: 'membership',
    resourceId: target.id,
    metadata: { targetUserId, newRole },
  });
}

export function removeOrganizationMember(
  actorUserId: string,
  orgIdOrSlug: string,
  targetUserId: string
): void {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'members.remove');
  const db = getPhase14Db();
  const target = db
    .prepare(
      `SELECT id, role FROM organization_memberships WHERE organization_id = ? AND user_id = ? AND status = 'ACTIVE'`
    )
    .get(membership.organizationId, targetUserId) as { id: string; role: OrgRole } | undefined;

  if (!target) {
    throw new AuthError('NOT_FOUND', 'Organization member not found.', 404);
  }
  if (target.role === 'OWNER') {
    throw new AuthError('FORBIDDEN', 'Cannot remove the organization owner.', 403);
  }

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(`UPDATE organization_memberships SET status = 'REMOVED', updated_at = ? WHERE id = ?`).run(
      now,
      target.id
    );
    db.prepare(
      `UPDATE classroom_memberships SET status = 'REMOVED' WHERE organization_id = ? AND user_id = ?`
    ).run(membership.organizationId, targetUserId);

    recordAuditLog({
      organizationId: membership.organizationId,
      actorUserId,
      action: 'member.removed',
      resourceType: 'membership',
      resourceId: target.id,
      metadata: { targetUserId },
    });
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function createInvitation(
  actorUserId: string,
  orgIdOrSlug: string,
  input: { email: string; role: Exclude<OrgRole, 'OWNER'>; expiresInDays?: number }
): { invitation: InvitationRecord; devInvitationToken?: string } {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'members.invite');
  const db = getPhase14Db();
  const normEmail = normalizeEmail(input.email);

  const dup = db
    .prepare(
      `SELECT id FROM invitations WHERE organization_id = ? AND invited_email = ? AND status = 'PENDING'`
    )
    .get(membership.organizationId, normEmail);
  if (dup) {
    throw new AuthError('DUPLICATE_INVITATION', 'A pending invitation already exists for this email.', 409);
  }

  const rawToken = crypto.randomBytes(24).toString('base64url');
  const tokenHash = hashOpaqueToken(rawToken);
  const id = `inv_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + (input.expiresInDays ?? 7) * 24 * 60 * 60 * 1000
  ).toISOString();

  db.prepare(
    `INSERT INTO invitations
     (id, organization_id, invited_email, role, invitation_token_hash, status, expires_at, invited_by_user_id, created_at)
     VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?, ?)`
  ).run(
    id,
    membership.organizationId,
    normEmail,
    input.role,
    tokenHash,
    expiresAt,
    actorUserId,
    now.toISOString()
  );

  recordAuditLog({
    organizationId: membership.organizationId,
    actorUserId,
    action: 'invitation.created',
    resourceType: 'invitation',
    resourceId: id,
    metadata: { role: input.role },
  });

  return {
    invitation: {
      id,
      organizationId: membership.organizationId,
      invitedEmail: normEmail,
      role: input.role,
      status: 'PENDING',
      expiresAt,
      invitedByUserId: actorUserId,
      acceptedAt: null,
      createdAt: now.toISOString(),
    },
    ...(process.env.NODE_ENV !== 'production' ? { devInvitationToken: rawToken } : {}),
  };
}

export function listInvitations(actorUserId: string, orgIdOrSlug: string): InvitationRecord[] {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'members.invite');
  const db = getPhase14Db();
  const rows = db
    .prepare(`SELECT * FROM invitations WHERE organization_id = ? ORDER BY created_at DESC LIMIT 100`)
    .all(membership.organizationId) as Array<{
    id: string;
    organization_id: string;
    invited_email: string;
    role: Exclude<OrgRole, 'OWNER'>;
    status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';
    expires_at: string;
    invited_by_user_id: string;
    accepted_at: string | null;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    invitedEmail: r.invited_email,
    role: r.role,
    status: r.status,
    expiresAt: r.expires_at,
    invitedByUserId: r.invited_by_user_id,
    acceptedAt: r.accepted_at,
    createdAt: r.created_at,
  }));
}

export function revokeInvitation(
  actorUserId: string,
  orgIdOrSlug: string,
  invitationId: string
): void {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'members.invite');
  const db = getPhase14Db();
  const inv = db
    .prepare(`SELECT id FROM invitations WHERE id = ? AND organization_id = ?`)
    .get(invitationId, membership.organizationId);
  if (!inv) {
    throw new AuthError('NOT_FOUND', 'Invitation not found.', 404);
  }
  db.prepare(`UPDATE invitations SET status = 'REVOKED' WHERE id = ?`).run(invitationId);
  recordAuditLog({
    organizationId: membership.organizationId,
    actorUserId,
    action: 'invitation.revoked',
    resourceType: 'invitation',
    resourceId: invitationId,
  });
}

export function acceptInvitation(
  user: PublicUser,
  rawToken: string
): { organizationId: string; role: OrgRole } {
  const db = getPhase14Db();
  const tokenHash = hashOpaqueToken(rawToken);
  const inv = db
    .prepare(`SELECT * FROM invitations WHERE invitation_token_hash = ?`)
    .get(tokenHash) as
    | {
        id: string;
        organization_id: string;
        invited_email: string;
        role: Exclude<OrgRole, 'OWNER'>;
        status: string;
        expires_at: string;
      }
    | undefined;

  if (!inv || inv.status !== 'PENDING') {
    throw new AuthError('INVALID_INVITATION', 'Invitation is invalid or no longer active.', 400);
  }
  if (new Date(inv.expires_at).getTime() <= Date.now()) {
    db.prepare(`UPDATE invitations SET status = 'EXPIRED' WHERE id = ?`).run(inv.id);
    throw new AuthError('INVITATION_EXPIRED', 'Invitation has expired.', 400);
  }
  if (normalizeEmail(user.email) !== inv.invited_email) {
    throw new AuthError(
      'EMAIL_MISMATCH',
      'This invitation was issued for a different email address.',
      403
    );
  }

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO organization_memberships
       (id, organization_id, user_id, role, status, joined_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, ?)
       ON CONFLICT(organization_id, user_id) DO UPDATE SET role = excluded.role, status = 'ACTIVE', updated_at = excluded.updated_at`
    ).run(
      `mem_${crypto.randomBytes(8).toString('hex')}`,
      inv.organization_id,
      user.id,
      inv.role,
      now,
      now,
      now
    );

    db.prepare(
      `UPDATE invitations SET status = 'ACCEPTED', accepted_by_user_id = ?, accepted_at = ? WHERE id = ?`
    ).run(user.id, now, inv.id);

    recordAuditLog({
      organizationId: inv.organization_id,
      actorUserId: user.id,
      action: 'invitation.accepted',
      resourceType: 'invitation',
      resourceId: inv.id,
      metadata: { role: inv.role },
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return { organizationId: inv.organization_id, role: inv.role };
}
