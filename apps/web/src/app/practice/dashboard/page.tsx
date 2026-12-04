import type { Metadata } from 'next';
import { getTopicSummaries, queryProblems } from '@/lib/practice/problems';
import { getPracticeProgressForOwner } from '@/lib/practice/practiceStore';
import { PracticeDashboardClient } from '@/components/practice/PracticeDashboardClient';

export const metadata: Metadata = {
  title: 'Practice Dashboard — CodeOrbit',
  description:
    'Track solved coding problems, acceptance rate, bookmarks, and assessment history.',
};

export default function PracticeDashboardPage() {
  const allProblems = queryProblems();
  const initialProgress = getPracticeProgressForOwner('anonymous-ssr');
  const initialTopics = getTopicSummaries();

  return (
    <PracticeDashboardClient
      allProblems={allProblems}
      initialProgress={initialProgress}
      initialTopics={initialTopics}
      initialSubmissions={[]}
      initialAttempts={[]}
    />
  );
}
