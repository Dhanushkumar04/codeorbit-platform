import Link from 'next/link';
import { ArrowRight, Bot, Brain, Sparkles } from 'lucide-react';

export function AiLearningSection() {
  return (
    <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            AI-Powered Learning
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            AI Tutor, SensAI &amp; AI Lab
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Get step-by-step explanations, personalized skill diagnostics, and AI-assisted code
            refactoring with diff previews — all integrated with CodeOrbit’s safe execution tools.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href="/ai-tutor"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 space-y-3 hover:border-indigo-500 transition-colors"
          >
            <Bot className="h-6 w-6 text-indigo-500" />
            <h3 className="text-lg font-bold">AI Tutor</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Conversational programming mentor with 7 learning modes including Hint Mode,
              Debugging, SQL Tutor, and context attachment.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Open AI Tutor <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/sensai"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 space-y-3 hover:border-indigo-500 transition-colors"
          >
            <Brain className="h-6 w-6 text-emerald-500" />
            <h3 className="text-lg font-bold">SensAI</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Deterministic skill analysis, diagnostic assessments, and adaptive learning roadmaps
              powered by your real CodeOrbit progress.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Open SensAI <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/ai-lab"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 space-y-3 hover:border-indigo-500 transition-colors"
          >
            <Sparkles className="h-6 w-6 text-amber-500" />
            <h3 className="text-lg font-bold">AI Lab</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Monaco coding workspace for generating, debugging, refactoring, optimizing, and
              reviewing code with explicit diff approval.
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Open AI Lab <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
