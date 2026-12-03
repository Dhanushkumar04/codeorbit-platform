import { NextRequest, NextResponse } from 'next/server';
import { ProjectIdSchema, ProjectPayloadSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import {
  deleteProjectById,
  getProjectById,
  updateProjectById,
} from '@/lib/playground/projectStore';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!ProjectIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  const { token, isNew } = resolveOwnerToken(req);
  const outcome = getProjectById(id, token);

  if (outcome.status === 'NOT_FOUND') {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
  if (outcome.status === 'FORBIDDEN') {
    return NextResponse.json(
      { error: 'This project is private.' },
      { status: 403 }
    );
  }

  const res = NextResponse.json({ project: outcome.project }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!ProjectIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  if (!checkRateLimit(`project-update:${clientIp}`).allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = ProjectPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid project payload.' },
      { status: 400 }
    );
  }

  const { token } = resolveOwnerToken(req);
  const outcome = updateProjectById(id, parsed.data, token);

  if (outcome.status === 'NOT_FOUND') {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
  if (outcome.status === 'FORBIDDEN') {
    return NextResponse.json(
      { error: 'Only the project owner can update this project.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ project: outcome.project }, { status: 200 });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!ProjectIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const outcome = deleteProjectById(id, token);

  if (outcome === 'NOT_FOUND') {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }
  if (outcome === 'FORBIDDEN') {
    return NextResponse.json(
      { error: 'Only the project owner can delete this project.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true }, { status: 200 });
}
