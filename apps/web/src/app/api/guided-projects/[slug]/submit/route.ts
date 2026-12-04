import { NextRequest, NextResponse } from 'next/server';
import { SubmitProjectSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { submitGuidedProject } from '@/lib/projects/projectService';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const rate = checkRateLimit(`project-submit:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before resubmitting.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = SubmitProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { slug } = await context.params;
  const { token, isNew } = resolveOwnerToken(req);

  const result = submitGuidedProject({
    ownerToken: token,
    slug,
    description: parsed.data.description,
    previewUrl: parsed.data.previewUrl || undefined,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const res = NextResponse.json(
    {
      submission: result.submission,
      progress: result.progress,
      reward: result.reward,
    },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
