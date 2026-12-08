'use client';

import { useEffect, useRef, useState } from 'react';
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
  ChevronDown,
  Code2,
  Compass,
  Crown,
  Database,
  FolderGit2,
  Globe,
  GraduationCap,
  Home,
  LogIn,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Swords,
  Terminal,
  Trophy,
  User,
  X,
} from 'lucide-react';

interface NavLinkItem {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: string;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavLinkItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'learn',
    label: 'Learn',
    items: [
      {
        href: '/learn',
        label: 'Tutorials',
        description: 'Structured language tracks & lessons',
        icon: BookOpen,
        matchPrefix: '/learn',
      },
      {
        href: '/reference',
        label: 'Reference',
        description: 'Searchable syntax & standard library',
        icon: BookMarked,
        matchPrefix: '/reference',
      },
      {
        href: '/pro',
        label: 'CodeOrbit PRO',
        description: 'PRO learning dashboard & progress',
        icon: Crown,
        matchPrefix: '/pro',
      },
      {
        href: '/pro/paths',
        label: 'Learning Paths',
        description: 'Guided career & skill roadmaps',
        icon: Compass,
        matchPrefix: '/pro/paths',
      },
      {
        href: '/pro/courses',
        label: 'Premium Courses',
        description: 'Interactive split-screen courses',
        icon: GraduationCap,
        matchPrefix: '/pro/courses',
      },
    ],
  },
  {
    id: 'practice',
    label: 'Practice',
    items: [
      {
        href: '/practice',
        label: 'Coding Challenges',
        description: '100+ problems with Judge0 judging',
        icon: Swords,
        matchPrefix: '/practice',
      },
      {
        href: '/assessments',
        label: 'Skill Assessments',
        description: 'Timed coding & concept quizzes',
        icon: Award,
        matchPrefix: '/assessments',
      },
      {
        href: '/projects',
        label: 'Guided Projects',
        description: '15 multi-file portfolio projects',
        icon: FolderGit2,
        matchPrefix: '/projects',
      },
      {
        href: '/gamification',
        label: 'XP & Badges',
        description: 'Levels, streaks & 22 achievements',
        icon: Trophy,
        matchPrefix: '/gamification',
      },
      {
        href: '/certificates',
        label: 'Certificates',
        description: 'Verifiable PDF certificates & QR',
        icon: Award,
        matchPrefix: '/certificates',
      },
    ],
  },
  {
    id: 'ai',
    label: 'AI',
    items: [
      {
        href: '/ai-tutor',
        label: 'AI Tutor',
        description: 'Conversational mentor with 7 modes',
        icon: Bot,
        matchPrefix: '/ai-tutor',
      },
      {
        href: '/sensai',
        label: 'SensAI',
        description: 'Skill diagnostics & adaptive roadmaps',
        icon: Brain,
        matchPrefix: '/sensai',
      },
      {
        href: '/ai-lab',
        label: 'AI Lab',
        description: 'Monaco coding workspace with diff preview',
        icon: Sparkles,
        matchPrefix: '/ai-lab',
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      {
        href: '/compiler/python',
        label: 'Online Compiler',
        description: '10 languages powered by Judge0',
        icon: Terminal,
        matchPrefix: '/compiler',
      },
      {
        href: '/sql',
        label: 'SQLite IDE',
        description: 'Interactive SQL editor & explorer',
        icon: Database,
        matchPrefix: '/sql',
      },
      {
        href: '/playground/web',
        label: 'Web Playground',
        description: 'HTML/CSS/JS & multi-file projects',
        icon: Globe,
        matchPrefix: '/playground',
      },
      {
        href: '/visualizer',
        label: 'Code Visualizer',
        description: 'Step-by-step execution & call stack',
        icon: Activity,
        matchPrefix: '/visualizer',
      },
    ],
  },
  {
    id: 'institutions',
    label: 'Institutions',
    items: [
      {
        href: '/institutions',
        label: 'Organizations',
        description: 'Manage institutions, members & invites',
        icon: Building2,
        matchPrefix: '/institutions',
      },
      {
        href: '/educator',
        label: 'Educator Dashboard',
        description: 'Classrooms, assignments & grading',
        icon: GraduationCap,
        matchPrefix: '/educator',
      },
      {
        href: '/account',
        label: 'Account',
        description: 'Profile & security settings',
        icon: User,
        matchPrefix: '/account',
      },
    ],
  },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { user?: { name: string; email: string } | null } | null) => {
        if (active) setCurrentUser(d?.user ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenGroup(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next);
    }
  };

  const isItemActive = (item: NavLinkItem) => {
    if (item.href === '/') return pathname === '/';
    return item.matchPrefix ? pathname.startsWith(item.matchPrefix) : pathname === item.href;
  };

  const isGroupActive = (group: NavGroup) => group.items.some(isItemActive);

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {appName}
            </span>
          </Link>

          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1">
            <Link
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                pathname === '/'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>

            {NAV_GROUPS.map((group) => {
              const active = isGroupActive(group);
              const isOpen = openGroup === group.id;
              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => setOpenGroup(group.id)}
                  onMouseLeave={() => setOpenGroup((prev) => (prev === group.id ? null : prev))}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGroup((prev) => (prev === group.id ? null : group.id))}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      active
                        ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-1.5 z-50 w-72">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-2 space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const itemActive = isItemActive(item);
                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setOpenGroup(null)}
                              className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition ${
                                itemActive
                                  ? 'bg-indigo-600/10 text-indigo-600 dark:text-indigo-300'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <Icon className="h-4 w-4 mt-0.5 shrink-0 text-indigo-500" />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold leading-tight">
                                  {item.label}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {item.description}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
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

          {currentUser ? (
            <Link
              href="/account"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition"
            >
              <User className="h-4 w-4 text-indigo-500" />
              <span>{currentUser.name}</span>
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}

          <Link
            href="/compiler/python"
            className="hidden sm:inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs whitespace-nowrap transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Start Coding
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200 lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile Navigation"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 lg:hidden max-h-[80vh] overflow-y-auto space-y-4"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
