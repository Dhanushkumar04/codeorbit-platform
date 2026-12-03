'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TutorialLanguageId, TutorialLesson } from '@codeorbit/shared';

export interface RecentLessonEntry {
  id: string;
  language: TutorialLanguageId;
  slug: string;
  title: string;
  viewedAt: string;
}

interface LearningProgressState {
  completedLessonIds: string[];
  recentLessons: RecentLessonEntry[];
  activeTrack: TutorialLanguageId | null;

  recordLessonView: (lesson: TutorialLesson) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  markLessonCompleted: (lessonId: string) => void;
  resetProgress: () => void;
}

export const useLearningProgressStore = create<LearningProgressState>()(
  persist(
    (set, get) => ({
      completedLessonIds: [],
      recentLessons: [],
      activeTrack: null,

      recordLessonView: (lesson) => {
        const entry: RecentLessonEntry = {
          id: lesson.id,
          language: lesson.language,
          slug: lesson.slug,
          title: lesson.title,
          viewedAt: new Date().toISOString(),
        };
        const filtered = get().recentLessons.filter((r) => r.id !== lesson.id);
        set({
          activeTrack: lesson.language,
          recentLessons: [entry, ...filtered].slice(0, 8),
        });
      },

      toggleLessonCompleted: (lessonId) => {
        const current = get().completedLessonIds;
        const exists = current.includes(lessonId);
        set({
          completedLessonIds: exists
            ? current.filter((id) => id !== lessonId)
            : [...current, lessonId],
        });
      },

      markLessonCompleted: (lessonId) => {
        const current = get().completedLessonIds;
        if (!current.includes(lessonId)) {
          set({ completedLessonIds: [...current, lessonId] });
        }
      },

      resetProgress: () =>
        set({
          completedLessonIds: [],
          recentLessons: [],
          activeTrack: null,
        }),
    }),
    {
      name: 'codeorbit-learning-progress',
    }
  )
);
