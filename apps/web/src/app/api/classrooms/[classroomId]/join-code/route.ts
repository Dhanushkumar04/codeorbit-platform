import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { rotateClassroomJoinCode } from '@/lib/institutions/classroomService';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const result = rotateClassroomJoinCode(user.id, classroomId);
    return NextResponse.json(result);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
