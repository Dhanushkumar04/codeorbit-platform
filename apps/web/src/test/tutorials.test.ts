// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getAdjacentLessons,
  getAllLessons,
  getLesson,
  getLessonsForLanguage,
  getTutorialTrack,
  getTutorialTracks,
  searchTutorials,
} from '@/lib/tutorials/content';

describe('Tutorial Content Catalog & Search', () => {
  it('provides 5 language tracks with exact expected lesson counts', () => {
    const tracks = getTutorialTracks();
    expect(tracks.map((t) => t.id)).toEqual([
      'python',
      'c',
      'cpp',
      'java',
      'javascript',
    ]);
    expect(getLessonsForLanguage('python')).toHaveLength(25);
    expect(getLessonsForLanguage('c')).toHaveLength(9);
    expect(getLessonsForLanguage('cpp')).toHaveLength(9);
    expect(getLessonsForLanguage('java')).toHaveLength(9);
    expect(getLessonsForLanguage('javascript')).toHaveLength(10);
    expect(getAllLessons()).toHaveLength(62);
  });

  it('ensures every lesson has complete educational structure', () => {
    for (const lesson of getAllLessons()) {
      expect(lesson.title.trim().length).toBeGreaterThan(0);
      expect(lesson.description.trim().length).toBeGreaterThan(0);
      expect(lesson.learningObjectives.length).toBeGreaterThan(0);
      expect(lesson.sections.length).toBeGreaterThan(0);
      expect(lesson.exercise.prompt.trim().length).toBeGreaterThan(0);
    }
  });

  it('handles missing lessons, invalid slugs, and adjacent navigation', () => {
    expect(getTutorialTrack('rust')).toBeUndefined();
    expect(getLesson('python', 'nonexistent-slug')).toBeUndefined();

    const first = getAdjacentLessons('python', 'introduction');
    expect(first.prev).toBeNull();
    expect(first.next?.slug).toBe('installing-and-running');

    const last = getAdjacentLessons('python', 'file-handling');
    expect(last.prev?.slug).toBe('exceptions');
    expect(last.next).toBeNull();
  });

  it('searches across titles, keywords, and language filters', () => {
    const loopResults = searchTutorials('for loop', 'python');
    expect(loopResults.some((r) => r.lesson.slug === 'for-loop')).toBe(true);

    const kwResults = searchTutorials('destructuring', 'javascript');
    expect(kwResults.some((r) => r.lesson.slug === 'objects')).toBe(true);

    const empty = searchTutorials('zzzz_no_such_topic_xyz');
    expect(empty).toHaveLength(0);
  });
});
