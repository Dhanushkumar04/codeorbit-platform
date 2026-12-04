import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { startGuidedProject } from '@/lib/projects/projectService';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { token, isNew } = resolveOwnerToken(req);

  const result = startGuidedProject(token, slug);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const res = NextResponse.json(
    {
      project: result.project,
      progress: result.progress,
      workspace: result.workspace,
      newlyUnlocked: result.newlyUnlocked,
    },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
