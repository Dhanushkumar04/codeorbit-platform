import { NextResponse } from 'next/server';
import { getAssessmentCatalog } from '@/lib/assessments/content';

export async function GET() {
  const assessments = getAssessmentCatalog();
  return NextResponse.json({ assessments }, { status: 200 });
}
