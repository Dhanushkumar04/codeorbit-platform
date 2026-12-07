'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Award,
  BookMarked,
  BookOpen,
  Bot,
  Brain,
  Building2,
  Code2,
  Compass,
  Crown,
  Database,
  FolderGit2,
  Globe,
  GraduationCap,
  Home,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Swords,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learning', icon: BookOpen, matchPrefix: '/learn' },
  { href: '/reference', label: 'Reference', icon: BookMarked, matchPrefix: '/reference' },
  { href: '/practice', label: 'Practice', icon: Swords, matchPrefix: '/practice' },
  { href: '/assessments', label: 'Assessments', icon: Award, matchPrefix: '/assessments' },
  { href: '/projects', label: 'Projects', icon: FolderGit2, matchPrefix: '/projects' },
  { href: '/gamification', label: 'XP & Badges', icon: Trophy, matchPrefix: '/gamification' },
  { href: '/certificates', label: 'Certificates', icon: Award, matchPrefix: '/certificates' },
  { href: '/ai-tutor', label: 'AI Tutor', icon: Bot, matchPrefix: '/ai-tutor' },
  { href: '/sensai', label: 'SensAI', icon: Brain, matchPrefix: '/sensai' },
  { href: '/ai-lab', label: 'AI Lab', icon: Sparkles, matchPrefix: '/ai-lab' },
  { href: '/institutions', label: 'Institutions', icon: Building2, matchPrefix: '/institutions' },
  { href: '/pro', label: 'PRO', icon: Crown, matchPrefix: '/pro' },
  { href: '/pro/paths', label: 'Paths', icon: Compass, matchPrefix: '/pro/paths' },
  { href: '/pro/courses', label: 'Courses', icon: GraduationCap, matchPrefix: '/pro/courses' },
  { href: '/compiler/python', label: 'Compiler', icon: Terminal, matchPrefix: '/compiler' },
  { href: '/sql', label: 'SQL', icon: Database, matchPrefix: '/sql' },
  { href: '/playground/web', label: 'Web', icon: Globe, matchPrefix: '/playground' },
  { href: '/visualizer', label: 'Visualizer', icon: Activity, matchPrefix: '/visualizer' },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next);
    }
  };

  const isActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.href === '/') return pathname === '/';
    if (item.href === '/pro') {
      return pathname === '/pro';
    }
    return item.matchPrefix ? pathname.startsWith(item.matchPrefix) : pathname === item.href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {appName}
            </span>
          </Link>

          <nav aria-label="Main Navigation" className="hidden xl:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <Link
            href="/compiler/python"
            className="hidden sm:inline-flex items-center rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Start Coding
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200 xl:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile Navigation"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 xl:hidden space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
