import { NextRequest, NextResponse } from 'next/server';
import { ProjectPayloadSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import { createProject } from '@/lib/playground/projectStore';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';

  const rate = checkRateLimit(`project-create:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before saving again.' },
      { status: 429 }
    );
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
      {
        error: parsed.error.issues[0]?.message || 'Invalid project payload.',
      },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const project = createProject(parsed.data, token);
  const res = NextResponse.json({ project }, { status: 201 });
  return attachOwnerCookie(res, token, isNew);
}
