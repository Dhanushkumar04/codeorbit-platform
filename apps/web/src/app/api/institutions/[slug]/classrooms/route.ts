import { NextRequest, NextResponse } from 'next/server';
import { CreateClassroomSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  createClassroom,
  listClassroomsForUser,
} from '@/lib/institutions/classroomService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const classrooms = listClassroomsForUser(user.id, slug);
    return NextResponse.json({ classrooms });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = CreateClassroomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid classroom details.' }, { status: 400 });
    }
    const classroom = createClassroom(user.id, slug, parsed.data);
    return NextResponse.json({ classroom }, { status: 201 });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
