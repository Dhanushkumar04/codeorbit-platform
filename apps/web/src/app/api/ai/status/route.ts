import { NextResponse } from 'next/server';
import { getPublicAiStatus } from '@codeorbit/ai';

export async function GET() {
  return NextResponse.json({ status: getPublicAiStatus() });
}
