import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getTopicSummaries,
  queryProblems,
  slugToTopic,
} from '@/lib/practice/problems';
import { TopicDetailClient } from '@/components/practice/TopicDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = slugToTopic(slug);
  if (!topic) return { title: 'Topic Not Found — CodeOrbit' };
  return {
    title: `${topic} Practice Problems — CodeOrbit`,
    description: `Solve ${topic} coding challenges across Easy, Medium, and Hard difficulties.`,
  };
}

export default async function PracticeTopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topicName = slugToTopic(slug);
  if (!topicName) {
    notFound();
  }

  const summary = getTopicSummaries().find((t) => t.slug === slug);
  if (!summary) {
    notFound();
  }

  const problems = queryProblems({ topic: topicName });

  return (
    <TopicDetailClient topic={summary} problems={problems} solvedIds={[]} />
  );
}
