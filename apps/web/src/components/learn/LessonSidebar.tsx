'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, ChevronRight, Menu, X } from 'lucide-react';
import { TutorialLesson, TutorialTrack } from '@codeorbit/shared';
import { useLearningProgressStore } from '@/features/learn/store/useLearningProgressStore';

interface LessonSidebarProps {
  track: TutorialTrack;
  lessons: TutorialLesson[];
  activeSlug: string;
}

export function LessonSidebar({
  track,
  lessons,
  activeSlug,
}: LessonSidebarProps) {
  const { completedLessonIds } = useLearningProgressStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLesson = lessons.find((l) => l.slug === activeSlug);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleChapter = (id: string) =>
    setCollapsed((c) => ({ ...c, [id]: !c[id] }));

  const navContent = (
    <div className="space-y-3">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
        <Link
          href={`/learn/${track.id}`}
          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-500"
        >
          {track.name} Tutorial
        </Link>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {lessons.filter((l) => completedLessonIds.includes(l.id)).length} /{' '}
          {lessons.length} completed
        </p>
      </div>

      {track.chapters.map((ch) => {
        const chLessons = lessons.filter((l) => l.chapterId === ch.id);
        const isCurrentChapter = activeLesson?.chapterId === ch.id;
        const isOpen =
          ch.id in collapsed ? !collapsed[ch.id] : isCurrentChapter || track.chapters.length <= 2;

        return (
          <div key={ch.id} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleChapter(ch.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              <span>{ch.title}</span>
              {isOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>

            {isOpen && (
              <ul className="space-y-0.5 pl-2">
                {chLessons.map((lesson) => {
                  const isActive = lesson.slug === activeSlug;
                  const isDone = completedLessonIds.includes(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/learn/${track.id}/${lesson.slug}`}
                        onClick={() => setMobileOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs transition ${
                          isActive
                            ? 'bg-indigo-600 font-semibold text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate">{lesson.title}</span>
                        {isDone && (
                          <CheckCircle2
                            aria-label="Completed"
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive ? 'text-white' : 'text-emerald-500'
                            }`}
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile collapsible chapter bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{track.name} Chapters &amp; Lessons</span>
        </button>
        {mobileOpen && <div className="mt-3 pb-2">{navContent}</div>}
      </div>

      {/* Desktop left sidebar */}
      <aside
        aria-label="Course Chapter Navigation"
        className="hidden w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-4 lg:block"
      >
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
          {navContent}
        </div>
      </aside>
    </>
  );
}
