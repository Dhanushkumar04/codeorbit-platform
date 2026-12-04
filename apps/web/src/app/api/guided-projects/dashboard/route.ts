import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  getAllProjectProgressForOwner,
  listProjectSubmissionsForOwner,
  queryGuidedProjects,
} from '@/lib/projects/projectService';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const progressList = getAllProjectProgressForOwner(token);
  const submissions = listProjectSubmissionsForOwner(token);
  const projects = queryGuidedProjects();

  const res = NextResponse.json(
    { projects, progressList, submissions },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
