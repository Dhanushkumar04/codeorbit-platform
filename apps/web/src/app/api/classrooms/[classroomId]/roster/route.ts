import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  listClassroomRoster,
  removeClassroomMember,
} from '@/lib/institutions/classroomService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const { searchParams } = new URL(req.url);
    const roster = listClassroomRoster(user.id, classroomId, {
      search: searchParams.get('search') ?? undefined,
      limit: Number(searchParams.get('limit') ?? 50),
      offset: Number(searchParams.get('offset') ?? 0),
    });
    return NextResponse.json({ roster });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const { searchParams } = new URL(req.url);
    const targetUserId = searchParams.get('userId');
    if (!targetUserId) {
      return NextResponse.json({ error: 'Missing userId.' }, { status: 400 });
    }
    removeClassroomMember(user.id, classroomId, targetUserId);
    return NextResponse.json({ removed: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
