'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Code2,
  ExternalLink,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import {
  ReferenceEntry,
  ReferenceLanguageId,
  ReferenceLanguageOverview,
} from '@codeorbit/shared';
import {
  getAllReferenceEntries,
  getReferenceEntry,
  getReferencesForLanguage,
  searchReferences,
} from '@/lib/references/content';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

interface ReferenceLandingViewProps {
  languages: ReferenceLanguageOverview[];
}

export function ReferenceLandingView({ languages }: ReferenceLandingViewProps) {
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<ReferenceLanguageId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const availableCategories = useMemo(() => {
    if (langFilter === 'all') {
      const set = new Set<string>();
      for (const lang of languages) {
        for (const cat of lang.categories) {
          set.add(cat);
        }
      }
      return Array.from(set);
    }
    const found = languages.find((l) => l.id === langFilter);
    return found ? found.categories : [];
  }, [languages, langFilter]);

  const isFiltering =
    query.trim().length > 0 || langFilter !== 'all' || categoryFilter !== 'all';

  const searchResults = useMemo(() => {
    if (!isFiltering) return [];
    if (query.trim().length > 0) {
      return searchReferences(query, langFilter, categoryFilter);
    }
    const all = getAllReferenceEntries();
    return all
      .filter((entry) => {
        if (langFilter !== 'all' && entry.language !== langFilter) return false;
        if (categoryFilter !== 'all' && entry.category !== categoryFilter) {
          return false;
        }
        return true;
      })
      .map((entry) => ({ entry, score: 1 }));
  }, [isFiltering, query, langFilter, categoryFilter]);

  const popularEntries = useMemo(() => {
    const picked: ReferenceEntry[] = [];
    for (const lang of languages) {
      for (const slug of lang.popularSlugs.slice(0, 2)) {
        const entry = getReferenceEntry(lang.id, slug);
        if (entry) picked.push(entry);
      }
    }
    return picked;
  }, [languages]);

  const handleLanguageChange = (next: ReferenceLanguageId | 'all') => {
    setLangFilter(next);
    setCategoryFilter('all');
  };

  const handleResetFilters = () => {
    setQuery('');
    setLangFilter('all');
    setCategoryFilter('all');
  };

  const totalCount = languages.reduce(
    (acc, l) => acc + getReferencesForLanguage(l.id).length,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-12">
        {/* Intro & Global Search */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70">
                <BookMarked className="h-3.5 w-3.5" />
                <span>{totalCount} Verified Reference Entries</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Programming Reference &amp; Documentation
              </h1>
              <p className="text-slate-600 dark:text-slate-300">
                Look up syntax, parameters, return values, and runnable code
                examples across Python, JavaScript, C, C++, and Java.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>Tutorials</span>
              </Link>
              <Link
                href="/compiler/python"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <Terminal className="h-4 w-4" />
                <span>Open Compiler</span>
              </Link>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search functions, methods, keywords, or headers (e.g. len, map, printf, sort, ArrayList)..."
                aria-label="Search programming reference"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={langFilter}
              onChange={(e) =>
                handleLanguageChange(e.target.value as ReferenceLanguageId | 'all')
              }
              aria-label="Filter reference by language"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Languages</option>
              {languages.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter reference by category"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Search Results Panel */}
          {isFiltering && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {searchResults.length}{' '}
                  {searchResults.length === 1 ? 'result' : 'results'}
                  {query.trim() ? ` for “${query.trim()}”` : ''}
                </h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  aria-label="Reset search filters"
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Clear filters
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No matching reference entries found. Try another function
                    name, keyword, or reset your filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    Reset search
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {searchResults.slice(0, 24).map(({ entry }) => (
                    <Link
                      key={entry.id}
                      href={`/reference/${entry.language}/${entry.slug}`}
                      className="group rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        <span className="uppercase font-semibold text-indigo-600 dark:text-indigo-400">
                          {entry.language}
                        </span>
                        <span className="truncate max-w-[140px]">
                          {entry.category}
                        </span>
                      </div>
                      <h3 className="font-mono font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {entry.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {entry.shortDescription}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Language Reference Cards */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Browse by Language
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Select a programming language to explore categorized APIs, syntax,
              and runnable examples.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {languages.map((lang) => (
              <div
                key={lang.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {getReferencesForLanguage(lang.id).length} entries
                      </span>
                      <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
                        {lang.name} Reference
                      </h3>
                    </div>
                    <Code2 className="h-6 w-6 text-indigo-500 shrink-0" />
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {lang.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {lang.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  <div className="pt-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Popular
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {lang.popularSlugs.map((slug) => (
                        <Link
                          key={slug}
                          href={`/reference/${lang.id}/${slug}`}
                          className="rounded border border-slate-200 dark:border-slate-700 px-2 py-0.5 font-mono text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                        >
                          {slug}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/reference/${lang.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>Explore {lang.name}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <Link
                      href={`/learn/${lang.id}`}
                      className="hover:text-indigo-500"
                    >
                      Tutorials
                    </Link>
                    <Link
                      href={`/compiler/${lang.compilerLanguageId}`}
                      className="hover:text-indigo-500"
                    >
                      Compiler
                    </Link>
                    <a
                      href={lang.officialDocsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 hover:text-indigo-500"
                    >
                      <span>Docs</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Reference Topics */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Popular Reference Topics
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {popularEntries.map((entry) => (
              <Link
                key={entry.id}
                href={`/reference/${entry.language}/${entry.slug}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors"
              >
                <div className="text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                  {entry.language}
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {entry.name}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {entry.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
