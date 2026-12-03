import {
  TutorialLanguageId,
  TutorialLesson,
  TutorialSearchResult,
  TutorialTrack,
} from '@codeorbit/shared';
import { TUTORIAL_TRACKS } from './tracks';
import { PYTHON_LESSONS_PART_1 } from './pythonLessonsPart1';
import { PYTHON_LESSONS_PART_2 } from './pythonLessonsPart2';
import { C_LESSONS } from './cLessons';
import { CPP_LESSONS } from './cppLessons';
import { JAVA_LESSONS } from './javaLessons';
import { JAVASCRIPT_LESSONS } from './javascriptLessons';

const LESSONS_BY_LANGUAGE: Record<TutorialLanguageId, TutorialLesson[]> = {
  python: [...PYTHON_LESSONS_PART_1, ...PYTHON_LESSONS_PART_2],
  c: C_LESSONS,
  cpp: CPP_LESSONS,
  java: JAVA_LESSONS,
  javascript: JAVASCRIPT_LESSONS,
};

export function getTutorialTracks(): TutorialTrack[] {
  return TUTORIAL_TRACKS;
}

export function getTutorialTrack(lang: string): TutorialTrack | undefined {
  return TUTORIAL_TRACKS.find((t) => t.id === lang);
}

export function getLessonsForLanguage(lang: string): TutorialLesson[] {
  if (lang in LESSONS_BY_LANGUAGE) {
    return LESSONS_BY_LANGUAGE[lang as TutorialLanguageId]
      .filter((l) => l.published)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }
  return [];
}

export function getLesson(lang: string, slug: string): TutorialLesson | undefined {
  return getLessonsForLanguage(lang).find((l) => l.slug === slug);
}

export function getAdjacentLessons(
  lang: string,
  slug: string
): { prev: TutorialLesson | null; next: TutorialLesson | null } {
  const list = getLessonsForLanguage(lang);
  const idx = list.findIndex((l) => l.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function getAllLessons(): TutorialLesson[] {
  return TUTORIAL_TRACKS.flatMap((t) => getLessonsForLanguage(t.id));
}

export function searchTutorials(
  rawQuery: string,
  langFilter?: TutorialLanguageId | 'all'
): TutorialSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const tracksToSearch =
    langFilter && langFilter !== 'all'
      ? TUTORIAL_TRACKS.filter((t) => t.id === langFilter)
      : TUTORIAL_TRACKS;

  const results: TutorialSearchResult[] = [];

  for (const track of tracksToSearch) {
    const lessons = getLessonsForLanguage(track.id);
    for (const lesson of lessons) {
      if (
        lesson.title.toLowerCase().includes(q) ||
        track.name.toLowerCase().includes(q)
      ) {
        results.push({ lesson, trackName: track.name, matchedField: 'title' });
      } else if (lesson.keywords.some((kw) => kw.toLowerCase().includes(q))) {
        results.push({ lesson, trackName: track.name, matchedField: 'keyword' });
      } else if (lesson.chapterTitle.toLowerCase().includes(q)) {
        results.push({ lesson, trackName: track.name, matchedField: 'chapter' });
      } else if (lesson.description.toLowerCase().includes(q)) {
        results.push({ lesson, trackName: track.name, matchedField: 'description' });
      }
    }
  }

  return results;
}
