import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { completeProjectMilestone } from '@/lib/projects/projectService';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string; milestoneId: string }> }
) {
  const { slug, milestoneId } = await context.params;
  const { token, isNew } = resolveOwnerToken(req);

  const result = completeProjectMilestone({
    ownerToken: token,
    slug,
    milestoneId,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const res = NextResponse.json(
    { progress: result.progress, reward: result.reward },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
