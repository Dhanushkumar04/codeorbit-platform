import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicAiStatus } from '@codeorbit/ai';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export const metadata: Metadata = {
  title: 'AI Tutor Settings — CodeOrbit',
};

export const dynamic = 'force-dynamic';

export default function AiTutorSettingsPage() {
  const status = getPublicAiStatus();
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">AI Provider &amp; Tutor Settings</h1>
          <Link
            href="/ai-tutor"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Back to AI Tutor
          </Link>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 text-sm">
          <p>
            <strong>Status:</strong> {status.configured ? 'Configured' : 'Not Configured'}
          </p>
          <p>
            <strong>Active Provider:</strong> {status.provider ?? 'None'}
          </p>
          <p>
            <strong>Active Model:</strong> {status.model ?? 'None'}
          </p>
          <p>
            <strong>Fallback Configured:</strong> {status.fallbackConfigured ? status.fallbackProvider : 'No'}
          </p>
          <p className="text-xs text-slate-500 pt-2">
            API keys are stored exclusively on the server via environment variables and are never
            exposed to the browser.
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
