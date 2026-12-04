import type { Metadata } from 'next';
import { getTopicSummaries } from '@/lib/practice/problems';
import { TopicsCatalogClient } from '@/components/practice/TopicsCatalogClient';

export const metadata: Metadata = {
  title: 'Topic-Wise Practice — CodeOrbit',
  description:
    'Practice coding challenges organized by data structures and algorithms topics.',
};

export default function PracticeTopicsPage() {
  const topics = getTopicSummaries();
  return <TopicsCatalogClient topics={topics} />;
}
