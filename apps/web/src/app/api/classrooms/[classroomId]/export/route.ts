import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { exportClassroomGradesCsv } from '@/lib/institutions/assignmentService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ classroomId: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { classroomId } = await context.params;
    const csv = exportClassroomGradesCsv(user.id, classroomId);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="classroom-${classroomId}-grades.csv"`,
      },
    });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
