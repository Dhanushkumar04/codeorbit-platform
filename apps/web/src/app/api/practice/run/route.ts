import { NextRequest, NextResponse } from 'next/server';
import { PracticeRunSchema } from '@codeorbit/shared';
import { executeWithJudge0 } from '@/lib/execution/judge0';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import { prepareExecutionPayload } from '@/lib/practice/harness';
import {
  evaluateProblemAccess,
  getRawProblemBySlug,
} from '@/lib/practice/problems';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const rate = checkRateLimit(`practice-run:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before running again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = PracticeRunSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const problem = getRawProblemBySlug(parsed.data.problemSlug);
  if (!problem) {
    return NextResponse.json({ error: 'Problem not found.' }, { status: 404 });
  }

  const entitlement = evaluateProblemAccess(problem);
  if (!entitlement.allowed) {
    return NextResponse.json(
      { error: entitlement.reason, entitlement },
      { status: 403 }
    );
  }

  let payload: { sourceCode: string; stdin: string };
  try {
    payload = prepareExecutionPayload({
      problem,
      language: parsed.data.language,
      userCode: parsed.data.sourceCode,
      rawInput:
        parsed.data.customInput ||
        problem.examples[0]?.input ||
        '',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unsupported language.' },
      { status: 400 }
    );
  }

  try {
    const result = await executeWithJudge0(
      {
        language: parsed.data.language,
        sourceCode: payload.sourceCode,
        stdin: payload.stdin,
      },
      req.signal
    );
    return NextResponse.json({ result }, { status: 200 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Execution service unavailable';
    return NextResponse.json(
      { error: 'Failed to execute code.', details: msg },
      { status: 502 }
    );
  }
}
