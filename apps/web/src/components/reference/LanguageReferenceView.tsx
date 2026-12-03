'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { ReferenceEntry, ReferenceLanguageOverview } from '@codeorbit/shared';
import { searchReferences } from '@/lib/references/content';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

interface LanguageReferenceViewProps {
  language: ReferenceLanguageOverview;
  entries: ReferenceEntry[];
}

export function LanguageReferenceView({
  language,
  entries,
}: LanguageReferenceViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length > 0) {
      return searchReferences(trimmed, language.id, selectedCategory).map(
        (r) => r.entry
      );
    }
    if (selectedCategory === 'all') return entries;
    return entries.filter((e) => e.category === selectedCategory);
  }, [query, selectedCategory, language.id, entries]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, ReferenceEntry[]>();
    for (const cat of language.categories) {
      map.set(cat, []);
    }
    for (const entry of filteredEntries) {
      const list = map.get(entry.category) ?? [];
      list.push(entry);
      map.set(entry.category, list);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [language.categories, filteredEntries]);

  const popularEntries = useMemo(
    () =>
      language.popularSlugs
        .map((slug) => entries.find((e) => e.slug === slug))
        .filter((e): e is ReferenceEntry => Boolean(e)),
    [language.popularSlugs, entries]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 space-y-10">
        {/* Breadcrumb & Header */}
        <div className="space-y-4">
          <Link
            href="/reference"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All References</span>
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {language.name} Reference
              </h1>
              <p className="text-slate-600 dark:text-slate-300">
                {language.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/learn/${language.id}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>{language.name} Tutorials</span>
              </Link>
              <Link
                href={`/compiler/${language.compilerLanguageId}`}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <Terminal className="h-4 w-4" />
                <span>Open {language.name} Compiler</span>
              </Link>
              <a
                href={language.officialDocsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span>Official Docs</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Popular Entries */}
        {popularEntries.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Popular {language.name} Topics
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {popularEntries.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/reference/${language.id}/${entry.slug}`}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {entry.name}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-500" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {entry.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Scoped Search & Category Filter */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${language.name} reference (${entries.length} topics)...`}
                aria-label={`Search ${language.name} reference`}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear language search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All ({entries.length})
              </button>
              {language.categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Categorized Entry List */}
          {groupedByCategory.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No {language.name} reference topics matched your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedByCategory.map(([category, list]) => (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {category}
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {list.length} {list.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((entry) => (
                      <Link
                        key={entry.id}
                        href={`/reference/${language.id}/${entry.slug}`}
                        className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-mono text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                            {entry.name}
                          </h3>
                          <span className="text-[11px] font-mono text-slate-400 truncate max-w-[110px]">
                            {entry.returnType}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {entry.shortDescription}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
