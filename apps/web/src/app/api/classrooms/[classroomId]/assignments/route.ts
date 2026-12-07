import { NextRequest, NextResponse } from 'next/server';
import { CreateAssignmentSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  createAssignment,
  listAssignmentsForClassroom,
} from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const assignments = listAssignmentsForClassroom(user.id, classroomId);
    return NextResponse.json({ assignments });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = CreateAssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid assignment payload.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const assignment = createAssignment(user.id, classroomId, parsed.data);
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
