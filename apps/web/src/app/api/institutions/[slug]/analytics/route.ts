import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { getOrganizationAnalytics } from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const analytics = getOrganizationAnalytics(user.id, slug);
    return NextResponse.json({ analytics });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
