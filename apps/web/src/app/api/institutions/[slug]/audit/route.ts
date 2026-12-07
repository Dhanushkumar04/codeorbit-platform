import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { listAuditLogsForOrganization } from '@/lib/institutions/auditService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const logs = listAuditLogsForOrganization(user.id, slug);
    return NextResponse.json({ logs });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
