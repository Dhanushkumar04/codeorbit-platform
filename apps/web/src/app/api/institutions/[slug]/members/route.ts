import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { listOrganizationMembers } from '@/lib/institutions/organizationService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const members = listOrganizationMembers(user.id, slug);
    return NextResponse.json({ members });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
