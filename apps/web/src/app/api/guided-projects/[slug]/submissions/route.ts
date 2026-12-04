import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getProjectBySlug } from '@/lib/projects/catalog';
import { listProjectSubmissionsForOwner } from '@/lib/projects/projectService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const { token, isNew } = resolveOwnerToken(req);
  const submissions = listProjectSubmissionsForOwner(token, project.id);

  const res = NextResponse.json({ submissions }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
