import { NextRequest, NextResponse } from 'next/server';
import {
  evaluateProblemAccess,
  getAdjacentProblems,
  getRawProblemBySlug,
  sanitizeProblemDetail,
} from '@/lib/practice/problems';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid problem slug' }, { status: 400 });
  }

  const raw = getRawProblemBySlug(slug);
  if (!raw) {
    return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  }

  const entitlement = evaluateProblemAccess(raw);
  const problem = sanitizeProblemDetail(raw);
  const adjacent = getAdjacentProblems(slug);

  if (!entitlement.allowed) {
    return NextResponse.json(
      {
        error: 'CodeOrbit PRO entitlement required',
        entitlement,
        problem,
        adjacent,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ problem, entitlement, adjacent }, { status: 200 });
}
