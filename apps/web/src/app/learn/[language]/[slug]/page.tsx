import { notFound } from 'next/navigation';
import {
  getAdjacentLessons,
  getLesson,
  getLessonsForLanguage,
  getTutorialTrack,
} from '@/lib/tutorials/content';
import { LessonReader } from '@/components/learn/LessonReader';

interface LessonPageProps {
  params: Promise<{ language: string; slug: string }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { language, slug } = await params;
  const track = getTutorialTrack(language);
  const lesson = getLesson(language, slug);

  if (!track || !lesson) {
    notFound();
  }

  const lessons = getLessonsForLanguage(track.id);
  const { prev, next } = getAdjacentLessons(track.id, lesson.slug);
  const relatedLessons = lesson.relatedSlugs
    .map((s) => getLesson(track.id, s))
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  return (
    <LessonReader
      track={track}
      lessons={lessons}
      lesson={lesson}
      prevLesson={prev}
      nextLesson={next}
      relatedLessons={relatedLessons}
    />
  );
}
