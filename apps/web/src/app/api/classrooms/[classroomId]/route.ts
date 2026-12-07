import { NextRequest, NextResponse } from 'next/server';
import { UpdateClassroomSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  getClassroomDetail,
  updateClassroom,
} from '@/lib/institutions/classroomService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const classroom = getClassroomDetail(user.id, classroomId);
    return NextResponse.json({ classroom });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateClassroomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid classroom update.' }, { status: 400 });
    }
    const classroom = updateClassroom(user.id, classroomId, parsed.data);
    return NextResponse.json({ classroom });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
