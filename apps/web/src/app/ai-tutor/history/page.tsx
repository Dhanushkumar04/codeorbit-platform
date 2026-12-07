import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export const metadata: Metadata = {
  title: 'AI Tutor History — CodeOrbit',
};

export default function AiTutorHistoryPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">AI Tutor Conversation History</h1>
          <Link
            href="/ai-tutor"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Open AI Tutor
          </Link>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Your conversations are stored per browser session using anonymous owner isolation and can
          be searched, renamed, or deleted directly from the AI Tutor sidebar.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
