import { NextRequest, NextResponse } from 'next/server';
import { ProjectsQuerySchema } from '@codeorbit/shared';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  getAllProjectProgressForOwner,
  queryGuidedProjects,
} from '@/lib/projects/projectService';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = ProjectsQuerySchema.safeParse({
    q: sp.get('q') ?? undefined,
    language: sp.get('language') ?? undefined,
    difficulty: sp.get('difficulty') ?? undefined,
    category: sp.get('category') ?? undefined,
    duration: sp.get('duration') ?? undefined,
    sort: sp.get('sort') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query parameters', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const projects = queryGuidedProjects(parsed.data);
  const progressList = getAllProjectProgressForOwner(token);

  const res = NextResponse.json(
    { projects, total: projects.length, progressList },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
