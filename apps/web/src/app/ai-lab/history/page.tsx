import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export const metadata: Metadata = {
  title: 'AI Lab Session History — CodeOrbit',
};

export default function AiLabHistoryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">AI Lab Session History</h1>
          <Link
            href="/ai-lab"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Open AI Lab
          </Link>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Saved AI Lab sessions are persisted per browser session with owner isolation.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
