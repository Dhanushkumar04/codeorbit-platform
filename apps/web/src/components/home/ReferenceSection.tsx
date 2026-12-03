import Link from 'next/link';
import { ArrowRight, BookMarked, Code2 } from 'lucide-react';
import { getReferenceLanguages, getReferencesForLanguage } from '@/lib/references/content';

export function ReferenceSection() {
  const languages = getReferenceLanguages();
  const totalEntries = languages.reduce(
    (sum, lang) => sum + getReferencesForLanguage(lang.id).length,
    0
  );

  return (
    <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70">
              <BookMarked className="h-3.5 w-3.5" />
              <span>{totalEntries} Reference Entries</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Quick Programming Reference
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              Look up built-in functions, standard library APIs, syntax, and
              runnable examples for Python, JavaScript, C, C++, and Java.
            </p>
          </div>

          <Link
            href="/reference"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <span>Browse All References</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {languages.map((lang) => (
            <Link
              key={lang.id}
              href={`/reference/${lang.id}`}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {lang.name}
                </span>
                <Code2 className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {lang.description}
              </p>
              <div className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {getReferencesForLanguage(lang.id).length} topics →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
