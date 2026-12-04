'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CourseProgressRecord } from '@codeorbit/shared';

interface LocalCourseProgress {
  courseId: string;
  completedLessonIds: string[];
  lastAccessedLessonId: string | null;
  lastAccessedLessonSlug: string | null;
  startedAt: string;
  lastAccessedAt: string;
}

interface ProProgressState {
  courses: Record<string, LocalCourseProgress>;
  hasHydratedFromServer: boolean;

  hydrateFromServer: () => Promise<void>;
  recordLessonVisit: (params: {
    courseId: string;
    lessonId: string;
    lessonSlug: string;
  }) => void;
  toggleLessonCompleted: (params: {
    courseId: string;
    lessonId: string;
    lessonSlug: string;
  }) => void;
  setServerRecord: (record: CourseProgressRecord) => void;
  resetLocalProgress: () => void;
}

function mergeRecord(
  existing: LocalCourseProgress | undefined,
  server: CourseProgressRecord
): LocalCourseProgress {
  const mergedCompleted = Array.from(
    new Set([
      ...(existing?.completedLessonIds ?? []),
      ...server.completedLessonIds,
    ])
  );
  const useServerLast =
    !existing || server.lastAccessedAt >= existing.lastAccessedAt;

  return {
    courseId: server.courseId,
    completedLessonIds: mergedCompleted,
    lastAccessedLessonId: useServerLast
      ? server.lastAccessedLessonId
      : existing.lastAccessedLessonId,
    lastAccessedLessonSlug: useServerLast
      ? server.lastAccessedLessonSlug
      : existing.lastAccessedLessonSlug,
    startedAt: existing?.startedAt ?? server.startedAt,
    lastAccessedAt: useServerLast
      ? server.lastAccessedAt
      : existing.lastAccessedAt,
  };
}

async function syncProgressToServer(body: {
  action: 'start' | 'visit' | 'complete' | 'uncomplete';
  courseId: string;
  lessonId?: string;
  lessonSlug?: string;
}): Promise<CourseProgressRecord | null> {
  try {
    const res = await fetch('/api/pro/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { progress?: CourseProgressRecord };
    return data.progress ?? null;
  } catch {
    return null;
  }
}

export const useProProgressStore = create<ProProgressState>()(
  persist(
    (set, get) => ({
      courses: {},
      hasHydratedFromServer: false,

      hydrateFromServer: async () => {
        if (get().hasHydratedFromServer) return;
        try {
          const res = await fetch('/api/pro/progress', { method: 'GET' });
          if (!res.ok) {
            set({ hasHydratedFromServer: true });
            return;
          }
          const data = (await res.json()) as {
            progressList?: CourseProgressRecord[];
          };
          if (Array.isArray(data.progressList)) {
            const nextCourses = { ...get().courses };
            for (const rec of data.progressList) {
              nextCourses[rec.courseId] = mergeRecord(
                nextCourses[rec.courseId],
                rec
              );
            }
            set({ courses: nextCourses, hasHydratedFromServer: true });
          } else {
            set({ hasHydratedFromServer: true });
          }
        } catch {
          set({ hasHydratedFromServer: true });
        }
      },

      recordLessonVisit: ({ courseId, lessonId, lessonSlug }) => {
        const now = new Date().toISOString();
        const prev = get().courses[courseId];
        set({
          courses: {
            ...get().courses,
            [courseId]: {
              courseId,
              completedLessonIds: prev?.completedLessonIds ?? [],
              lastAccessedLessonId: lessonId,
              lastAccessedLessonSlug: lessonSlug,
              startedAt: prev?.startedAt ?? now,
              lastAccessedAt: now,
            },
          },
        });

        void syncProgressToServer({
          action: 'visit',
          courseId,
          lessonId,
          lessonSlug,
        });
      },

      toggleLessonCompleted: ({ courseId, lessonId, lessonSlug }) => {
        const now = new Date().toISOString();
        const prev = get().courses[courseId];
        const currentCompleted = prev?.completedLessonIds ?? [];
        const isDone = currentCompleted.includes(lessonId);
        const nextCompleted = isDone
          ? currentCompleted.filter((id) => id !== lessonId)
          : [...currentCompleted, lessonId];

        set({
          courses: {
            ...get().courses,
            [courseId]: {
              courseId,
              completedLessonIds: nextCompleted,
              lastAccessedLessonId: lessonId,
              lastAccessedLessonSlug: lessonSlug,
              startedAt: prev?.startedAt ?? now,
              lastAccessedAt: now,
            },
          },
        });

        void syncProgressToServer({
          action: isDone ? 'uncomplete' : 'complete',
          courseId,
          lessonId,
          lessonSlug,
        });
      },

      setServerRecord: (record) => {
        set({
          courses: {
            ...get().courses,
            [record.courseId]: mergeRecord(get().courses[record.courseId], record),
          },
        });
      },

      resetLocalProgress: () =>
        set({ courses: {}, hasHydratedFromServer: false }),
    }),
    {
      name: 'codeorbit-pro-progress',
      partialize: (state) => ({ courses: state.courses }),
    }
  )
);

export function getCoursePercentage(
  completedCount: number,
  totalLessons: number
): number {
  if (totalLessons <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((completedCount / totalLessons) * 100)));
}
