import crypto from 'node:crypto';
import { AuditLogRecord } from '@codeorbit/shared';
import { requirePermission } from '@/lib/auth/rbac';
import { getPhase14Db } from '@/lib/phase14/db';

export function recordAuditLog(params: {
  organizationId: string | null;
  actorUserId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  metadata?: Record<string, unknown>;
}): void {
  const db = getPhase14Db();
  db.prepare(
    `INSERT INTO audit_logs
     (id, organization_id, actor_user_id, action, resource_type, resource_id, metadata_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `aud_${crypto.randomBytes(8).toString('hex')}`,
    params.organizationId,
    params.actorUserId,
    params.action,
    params.resourceType,
    params.resourceId,
    JSON.stringify(params.metadata ?? {}),
    new Date().toISOString()
  );
}

export function listAuditLogsForOrganization(
  actorUserId: string,
  orgIdOrSlug: string,
  options?: { limit?: number; offset?: number }
): AuditLogRecord[] {
  const membership = requirePermission(actorUserId, orgIdOrSlug, 'audit.read', {
    allowSuspendedForAdmin: true,
  });
  const db = getPhase14Db();
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const offset = Math.max(options?.offset ?? 0, 0);

  const rows = db
    .prepare(
      `SELECT a.*, u.name AS actor_name
       FROM audit_logs a
       JOIN auth_users u ON u.id = a.actor_user_id
       WHERE a.organization_id = ?
       ORDER BY a.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(membership.organizationId, limit, offset) as Array<{
    id: string;
    organization_id: string | null;
    actor_user_id: string;
    actor_name: string;
    action: string;
    resource_type: string;
    resource_id: string;
    metadata_json: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    actorUserId: r.actor_user_id,
    actorName: r.actor_name,
    action: r.action,
    resourceType: r.resource_type,
    resourceId: r.resource_id,
    metadata: JSON.parse(r.metadata_json || '{}') as Record<string, unknown>,
    createdAt: r.created_at,
  }));
}
