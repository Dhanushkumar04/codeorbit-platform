import type { Metadata } from 'next';
import { getTopicSummaries, queryProblems } from '@/lib/practice/problems';
import { getPracticeProgressForOwner } from '@/lib/practice/practiceStore';
import { PracticeCatalogClient } from '@/components/practice/PracticeCatalogClient';

export const metadata: Metadata = {
  title: 'Coding Challenges & Practice — CodeOrbit',
  description:
    'Solve 100 original coding problems across Easy, Medium, and Hard difficulties with automated Judge0 test evaluation.',
};

export default function PracticePage() {
  const problems = queryProblems();
  const topics = getTopicSummaries();
  const initialProgress = getPracticeProgressForOwner('anonymous-ssr');

  return (
    <PracticeCatalogClient
      problems={problems}
      topics={topics}
      initialProgress={initialProgress}
    />
  );
}
