import { NextRequest, NextResponse } from 'next/server';
import { JoinClassroomByCodeSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { joinClassroomByCode } from '@/lib/institutions/classroomService';

export async function POST(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const parsed = JoinClassroomByCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid join code.' }, { status: 400 });
    }
    const result = joinClassroomByCode(user.id, parsed.data.code);
    return NextResponse.json(result);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
