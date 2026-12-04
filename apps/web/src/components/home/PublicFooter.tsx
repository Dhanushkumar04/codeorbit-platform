import Link from 'next/link';
import { Code2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@codeorbit/shared';

export function PublicFooter() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Code2 className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white">
                {appName}
              </span>
            </Link>
            <p className="text-xs leading-relaxed">
              An independent browser-based programming workspace combining online
              compilers, an SQLite IDE, a multi-file web playground, and a code
              execution visualizer.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Tools
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/practice" className="hover:text-indigo-500">
                  Coding Challenges
                </Link>
              </li>
              <li>
                <Link href="/practice/dashboard" className="hover:text-indigo-500">
                  Practice Dashboard
                </Link>
              </li>
              <li>
                <Link href="/assessments" className="hover:text-indigo-500">
                  Skill Assessments
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-indigo-500">
                  Guided Projects
                </Link>
              </li>
              <li>
                <Link href="/gamification" className="hover:text-indigo-500">
                  XP &amp; Achievements
                </Link>
              </li>
              <li>
                <Link href="/certificates" className="hover:text-indigo-500">
                  Certificates
                </Link>
              </li>
              <li>
                <Link href="/pro" className="hover:text-indigo-500">
                  CodeOrbit PRO Dashboard
                </Link>
              </li>
              <li>
                <Link href="/pro/paths" className="hover:text-indigo-500">
                  PRO Learning Paths
                </Link>
              </li>
              <li>
                <Link href="/pro/courses" className="hover:text-indigo-500">
                  PRO Premium Courses
                </Link>
              </li>
              <li>
                <Link href="/learn" className="hover:text-indigo-500">
                  Programming Tutorials
                </Link>
              </li>
              <li>
                <Link href="/reference" className="hover:text-indigo-500">
                  Programming Reference
                </Link>
              </li>
              <li>
                <Link href="/compiler/python" className="hover:text-indigo-500">
                  Online Compiler
                </Link>
              </li>
              <li>
                <Link href="/sql" className="hover:text-indigo-500">
                  SQL Online IDE
                </Link>
              </li>
              <li>
                <Link href="/playground/web" className="hover:text-indigo-500">
                  Web &amp; Multi-file Playground
                </Link>
              </li>
              <li>
                <Link href="/visualizer" className="hover:text-indigo-500">
                  Code Visualizer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Compilers
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <li key={lang.id}>
                  <Link
                    href={`/compiler/${lang.id}`}
                    className="hover:text-indigo-500"
                  >
                    {lang.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              About {appName}
            </h3>
            <p className="mt-3 text-xs leading-relaxed">
              Built independently for learning and practicing programming in the
              browser. Tutorials, reference libraries, and structured learning
              tracks are planned for upcoming phases.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500">
          &copy; {year} {appName}. Independent programming education workspace.
        </div>
      </div>
    </footer>
  );
}
