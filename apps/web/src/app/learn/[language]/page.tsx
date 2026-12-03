import { notFound } from 'next/navigation';
import {
  getLessonsForLanguage,
  getTutorialTrack,
} from '@/lib/tutorials/content';
import { LanguageTrackView } from '@/components/learn/LanguageTrackView';

interface LanguageTrackPageProps {
  params: Promise<{ language: string }>;
}

export default async function LanguageTrackPage({
  params,
}: LanguageTrackPageProps) {
  const { language } = await params;
  const track = getTutorialTrack(language);
  if (!track) notFound();

  const lessons = getLessonsForLanguage(track.id);
  return <LanguageTrackView track={track} lessons={lessons} />;
}
