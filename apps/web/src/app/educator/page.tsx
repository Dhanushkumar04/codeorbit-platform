import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export const metadata: Metadata = {
  title: 'Educator Dashboard — CodeOrbit',
};

export default function EducatorDashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold">Educator Dashboard</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Manage your organizations, classrooms, assignments, student rosters, and grading from
          your authenticated institutional workspace.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/institutions"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Open My Organizations &amp; Classrooms
          </Link>
          <Link
            href="/auth/login"
            className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold"
          >
            Sign In / Switch Account
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
