import { NextRequest } from 'next/server';
import { AccountStatus, OrgStatus, PublicUser } from '@codeorbit/shared';
import { AuthError, setAccountStatusForAdmin } from '@/lib/auth/authService';
import { requireAuthenticatedUser } from '@/lib/auth/rbac';
import { recordAuditLog } from '@/lib/institutions/auditService';
import { getPhase14Db } from '@/lib/phase14/db';
import { logPlatformEvent } from '@/lib/security/logger';

export function requireSuperAdmin(req: NextRequest): PublicUser {
  const user = requireAuthenticatedUser(req);
  if (user.platformRole !== 'SUPER_ADMIN') {
    throw new AuthError('FORBIDDEN', 'Platform SUPER_ADMIN privileges required.', 403);
  }
  return user;
}

export function getPlatformOverview() {
  const db = getPhase14Db();
  const users = (db.prepare(`SELECT COUNT(*) AS cnt FROM auth_users`).get() as { cnt: number }).cnt;
  const organizations = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM organizations`).get() as { cnt: number }
  ).cnt;
  const classrooms = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM classrooms`).get() as { cnt: number }
  ).cnt;
  const assignments = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM assignments`).get() as { cnt: number }
  ).cnt;
  const submissions = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM assignment_submissions`).get() as { cnt: number }
  ).cnt;

  const recentAudit = db
    .prepare(
      `SELECT a.id, a.organization_id, a.actor_user_id, u.name AS actor_name, a.action, a.resource_type, a.resource_id, a.created_at
       FROM audit_logs a
       JOIN auth_users u ON u.id = a.actor_user_id
       ORDER BY a.created_at DESC
       LIMIT 30`
    )
    .all() as Array<Record<string, unknown>>;

  return {
    stats: { users, organizations, classrooms, assignments, submissions },
    recentAudit,
  };
}

export function listPlatformUsers(limit = 50, offset = 0) {
  const db = getPhase14Db();
  return db
    .prepare(
      `SELECT id, email, name, platform_role, account_status, created_at
       FROM auth_users ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(Math.min(limit, 100), Math.max(offset, 0)) as Array<Record<string, unknown>>;
}

export function updatePlatformUserStatus(
  adminUserId: string,
  targetUserId: string,
  status: AccountStatus
): void {
  if (adminUserId === targetUserId && status === 'DISABLED') {
    throw new AuthError('FORBIDDEN', 'Super-Admin cannot disable their own account.', 400);
  }
  const db = getPhase14Db();
  const target = db.prepare(`SELECT id FROM auth_users WHERE id = ?`).get(targetUserId);
  if (!target) {
    throw new AuthError('NOT_FOUND', 'User not found.', 404);
  }

  setAccountStatusForAdmin(targetUserId, status);
  recordAuditLog({
    organizationId: null,
    actorUserId: adminUserId,
    action: 'admin.user_status_updated',
    resourceType: 'user',
    resourceId: targetUserId,
    metadata: { status },
  });
  logPlatformEvent('info', 'admin.user_status_updated', { adminUserId, targetUserId, status });
}

export function listPlatformOrganizations(limit = 50, offset = 0) {
  const db = getPhase14Db();
  return db
    .prepare(
      `SELECT id, name, slug, status, created_at
       FROM organizations ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(Math.min(limit, 100), Math.max(offset, 0)) as Array<Record<string, unknown>>;
}

export function updatePlatformOrganizationStatus(
  adminUserId: string,
  orgId: string,
  status: OrgStatus
): void {
  const db = getPhase14Db();
  const org = db.prepare(`SELECT id FROM organizations WHERE id = ?`).get(orgId);
  if (!org) {
    throw new AuthError('NOT_FOUND', 'Organization not found.', 404);
  }

  db.prepare(`UPDATE organizations SET status = ?, updated_at = ? WHERE id = ?`).run(
    status,
    new Date().toISOString(),
    orgId
  );
  recordAuditLog({
    organizationId: orgId,
    actorUserId: adminUserId,
    action: 'admin.organization_status_updated',
    resourceType: 'organization',
    resourceId: orgId,
    metadata: { status },
  });
  logPlatformEvent('info', 'admin.organization_status_updated', { adminUserId, orgId, status });
}
