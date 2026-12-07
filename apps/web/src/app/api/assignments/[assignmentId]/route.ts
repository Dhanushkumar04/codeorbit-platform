import { NextRequest, NextResponse } from 'next/server';
import { UpdateAssignmentSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  getAssignmentDetail,
  updateAssignment,
} from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { assignmentId } = await context.params;
    const assignment = getAssignmentDetail(user.id, assignmentId);
    return NextResponse.json({ assignment });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { assignmentId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateAssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid assignment update.' }, { status: 400 });
    }
    const assignment = updateAssignment(user.id, assignmentId, parsed.data);
    return NextResponse.json({ assignment });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
