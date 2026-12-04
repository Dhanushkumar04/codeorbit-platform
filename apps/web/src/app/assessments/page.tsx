import type { Metadata } from 'next';
import { getAssessmentCatalog } from '@/lib/assessments/content';
import { AssessmentsCatalogClient } from '@/components/assessments/AssessmentsCatalogClient';

export const metadata: Metadata = {
  title: 'Skill Assessments & Quizzes — CodeOrbit',
  description:
    'Take timed programming quizzes and mixed coding assessments with automatic grading.',
};

export default function AssessmentsPage() {
  const assessments = getAssessmentCatalog();
  return <AssessmentsCatalogClient assessments={assessments} />;
}
