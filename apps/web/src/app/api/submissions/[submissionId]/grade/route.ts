import { NextRequest, NextResponse } from 'next/server';
import { GradeSubmissionSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { gradeSubmission } from '@/lib/institutions/assignmentService';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ submissionId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { submissionId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = GradeSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid grade payload.' }, { status: 400 });
    }
    const submission = gradeSubmission(user.id, submissionId, parsed.data);
    return NextResponse.json({ submission });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
