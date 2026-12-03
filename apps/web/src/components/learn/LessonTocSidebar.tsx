import Link from 'next/link';
import { TutorialLesson, TutorialTrack } from '@codeorbit/shared';

interface LessonTocSidebarProps {
  track: TutorialTrack;
  lesson: TutorialLesson;
  relatedLessons: TutorialLesson[];
}

export function LessonTocSidebar({
  track,
  lesson,
  relatedLessons,
}: LessonTocSidebarProps) {
  return (
    <aside
      aria-label="Table of Contents"
      className="hidden w-60 shrink-0 border-l border-slate-200 dark:border-slate-800 p-4 xl:block"
    >
      <div className="sticky top-20 space-y-6 text-xs">
        <div>
          <h3 className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            On This Page
          </h3>
          <ul className="mt-2.5 space-y-1.5">
            {lesson.sections.map((sec) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="block text-slate-600 dark:text-slate-300 hover:text-indigo-500"
                >
                  {sec.heading}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#practice-exercise"
                className="block text-slate-600 dark:text-slate-300 hover:text-indigo-500"
              >
                Practice Exercise
              </a>
            </li>
          </ul>
        </div>

        {relatedLessons.length > 0 && (
          <div>
            <h3 className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Related Topics
            </h3>
            <ul className="mt-2.5 space-y-1.5">
              {relatedLessons.map((rel) => (
                <li key={rel.id}>
                  <Link
                    href={`/learn/${track.id}/${rel.slug}`}
                    className="block text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {rel.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Learning Tip
          </p>
          <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
            Modify the runnable examples directly in this lesson to test how
            changing inputs affects the output.
          </p>
        </div>
      </div>
    </aside>
  );
}
