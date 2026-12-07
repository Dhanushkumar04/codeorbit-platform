import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { getClassroomAnalytics } from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const analytics = getClassroomAnalytics(user.id, classroomId);
    return NextResponse.json({ analytics });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
