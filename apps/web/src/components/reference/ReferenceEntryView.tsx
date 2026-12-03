'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  List,
  Terminal,
  X,
} from 'lucide-react';
import { ReferenceEntry, ReferenceLanguageOverview } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { InteractiveLessonExample } from '@/components/learn/InteractiveLessonExample';

export interface RelatedTutorialLink {
  slug: string;
  title: string;
}

interface ReferenceEntryViewProps {
  language: ReferenceLanguageOverview;
  entry: ReferenceEntry;
  allEntries: ReferenceEntry[];
  relatedTutorials: RelatedTutorialLink[];
}

export function ReferenceEntryView({
  language,
  entry,
  allEntries,
  relatedTutorials,
}: ReferenceEntryViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedSyntax, setCopiedSyntax] = useState(false);

  const groupedEntries = useMemo(() => {
    const map = new Map<string, ReferenceEntry[]>();
    for (const cat of language.categories) {
      map.set(cat, []);
    }
    for (const item of allEntries) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [language.categories, allEntries]);

  const relatedEntries = useMemo(
    () =>
      entry.relatedSlugs
        .map((slug) => allEntries.find((e) => e.slug === slug))
        .filter((e): e is ReferenceEntry => Boolean(e)),
    [entry.relatedSlugs, allEntries]
  );

  const handleCopySyntax = async () => {
    try {
      await navigator.clipboard.writeText(entry.syntax);
      setCopiedSyntax(true);
      setTimeout(() => setCopiedSyntax(false), 1800);
    } catch {
      // Clipboard unavailable in some environments
    }
  };

  const sidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href={`/reference/${language.id}`}
          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          {language.name} Reference
        </Link>
        <span className="text-xs text-slate-400">{allEntries.length}</span>
      </div>

      <nav aria-label={`${language.name} reference topics`} className="space-y-4">
        {groupedEntries.map(([category, items]) => (
          <div key={category} className="space-y-1">
            <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {category}
            </div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = item.slug === entry.slug;
                return (
                  <li key={item.id}>
                    <Link
                      href={`/reference/${language.id}/${item.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 font-semibold text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );

  const visualizerSupported =
    entry.language === 'python' || entry.language === 'javascript';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      {/* Mobile Sidebar Trigger */}
      <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 truncate">
          <Link href="/reference" className="hover:text-indigo-500">
            Reference
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link
            href={`/reference/${language.id}`}
            className="hover:text-indigo-500"
          >
            {language.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono font-semibold text-slate-900 dark:text-white truncate">
            {entry.name}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle reference sidebar"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-medium"
        >
          {mobileMenuOpen ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <List className="h-3.5 w-3.5" />
          )}
          <span>Topics</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-4 max-h-[60vh] overflow-y-auto">
          {sidebarContent}
        </div>
      )}

      <div className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_200px] gap-8">
          {/* Left Categorized Sidebar */}
          <aside className="hidden lg:block border-r border-slate-200 dark:border-slate-800 pr-5 max-h-[calc(100vh-8rem)] sticky top-20 overflow-y-auto">
            {sidebarContent}
          </aside>

          {/* Main Reference Content */}
          <main className="min-w-0 space-y-8">
            {/* Desktop Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
            >
              <Link href="/reference" className="hover:text-indigo-500">
                Reference
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/reference/${language.id}`}
                className="hover:text-indigo-500"
              >
                {language.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {entry.name}
              </span>
            </nav>

            {/* Header */}
            <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  {entry.category}
                </span>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {entry.compatibility}
                </span>
              </div>

              <h1 className="font-mono text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {entry.name}
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300">
                {entry.shortDescription}
              </p>
            </header>

            {/* Syntax */}
            <section id="syntax" className="space-y-2.5 scroll-mt-24">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Syntax
                </h2>
                <button
                  type="button"
                  onClick={handleCopySyntax}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {copiedSyntax ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-100">
                <code>{entry.syntax}</code>
              </pre>
            </section>

            {/* Parameters */}
            <section id="parameters" className="space-y-3 scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Parameters
              </h2>
              {entry.parameters.length === 0 ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No parameters required.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Parameter</th>
                        <th className="px-4 py-3 font-semibold">Type</th>
                        <th className="px-4 py-3 font-semibold">Required</th>
                        <th className="px-4 py-3 font-semibold">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {entry.parameters.map((param) => (
                        <tr
                          key={param.name}
                          className="bg-white dark:bg-slate-950"
                        >
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            {param.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                            {param.type}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {param.required ? (
                              <span className="rounded bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                                Required
                              </span>
                            ) : (
                              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium text-slate-600 dark:text-slate-400">
                                Optional
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                            {param.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Return Value */}
            <section id="return-value" className="space-y-2.5 scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Return Value
              </h2>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Type:{' '}
                  <code className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-slate-900 dark:text-slate-100">
                    {entry.returnType}
                  </code>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  {entry.returnValue}
                </p>
              </div>
            </section>

            {/* Interactive Example */}
            <section id="example" className="space-y-3 scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Interactive Example
              </h2>
              <InteractiveLessonExample
                title={entry.example.title}
                language={entry.language}
                initialCode={entry.example.code}
                expectedOutput={entry.example.expectedOutput}
                executable={entry.example.executable}
                stdin={entry.example.stdin}
                visualizerSupported={visualizerSupported}
              />
            </section>

            {/* Behavior Notes & Common Mistake */}
            <section id="notes" className="space-y-4 scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Behavior &amp; Notes
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {entry.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>

              {entry.commonMistake && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Common Mistake
                    </div>
                    <p className="text-sm text-amber-900 dark:text-amber-200">
                      {entry.commonMistake}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Related Entries, Tutorials & Official Docs */}
            <section
              id="related"
              className="space-y-5 border-t border-slate-200 dark:border-slate-800 pt-6 scroll-mt-24"
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Related Resources
              </h2>

              {relatedEntries.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Related {language.name} Reference
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedEntries.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/reference/${language.id}/${rel.slug}`}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:border-indigo-400"
                      >
                        {rel.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {relatedTutorials.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Related Tutorials
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedTutorials.map((tut) => (
                      <Link
                        key={tut.slug}
                        href={`/learn/${language.id}/${tut.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                        <span>{tut.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={entry.officialDocUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Official {language.name} Documentation</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <Link
                  href={`/compiler/${language.compilerLanguageId}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-500"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Open {language.name} Compiler</span>
                </Link>
              </div>
            </section>
          </main>

          {/* Right On-Page TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-3 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                On This Page
              </div>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li>
                  <a href="#syntax" className="hover:text-indigo-500">
                    Syntax
                  </a>
                </li>
                <li>
                  <a href="#parameters" className="hover:text-indigo-500">
                    Parameters
                  </a>
                </li>
                <li>
                  <a href="#return-value" className="hover:text-indigo-500">
                    Return Value
                  </a>
                </li>
                <li>
                  <a href="#example" className="hover:text-indigo-500">
                    Interactive Example
                  </a>
                </li>
                <li>
                  <a href="#notes" className="hover:text-indigo-500">
                    Behavior &amp; Notes
                  </a>
                </li>
                <li>
                  <a href="#related" className="hover:text-indigo-500">
                    Related Resources
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
