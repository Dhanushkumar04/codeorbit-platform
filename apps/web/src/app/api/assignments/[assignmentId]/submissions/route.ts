import { NextRequest, NextResponse } from 'next/server';
import { CreateSubmissionSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  listSubmissionsForAssignment,
  submitAssignment,
} from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { assignmentId } = await context.params;
    const submissions = listSubmissionsForAssignment(user.id, assignmentId);
    return NextResponse.json({ submissions });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ assignmentId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { assignmentId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = CreateSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid submission payload.' }, { status: 400 });
    }
    const submission = submitAssignment(user.id, assignmentId, parsed.data);
    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
