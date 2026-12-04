import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  evaluateProjectAccess,
  getProjectBySlug,
} from '@/lib/projects/catalog';
import { getProjectProgressForOwner } from '@/lib/projects/projectService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid project slug' }, { status: 400 });
  }

  const project = getProjectBySlug(slug);
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const entitlement = evaluateProjectAccess(project);
  if (!entitlement.allowed) {
    return NextResponse.json(
      {
        error: entitlement.reason,
        entitlement,
        project: {
          id: project.id,
          slug: project.slug,
          title: project.title,
          description: project.description,
          category: project.category,
          difficulty: project.difficulty,
          language: project.language,
          technologies: project.technologies,
          estimatedHours: project.estimatedHours,
          accessLevel: project.accessLevel,
          effectiveAccess: entitlement.accessLevel,
        },
      },
      { status: 403 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const progress = getProjectProgressForOwner(token, project.id);

  const res = NextResponse.json(
    { project, entitlement, progress },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
