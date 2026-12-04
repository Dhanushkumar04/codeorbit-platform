'use client';

import { Crown, Eye, Lock, Sparkles, Unlock } from 'lucide-react';
import { AccessLevel, CourseContentStatus } from '@codeorbit/shared';

export function AccessBadge({
  accessLevel,
  compact = false,
}: {
  accessLevel: AccessLevel;
  compact?: boolean;
}) {
  if (accessLevel === 'FREE') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
        <Unlock className="h-3 w-3" />
        <span>{compact ? 'Free' : 'Free Access'}</span>
      </span>
    );
  }

  if (accessLevel === 'PRO_PREVIEW') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
        <Eye className="h-3 w-3" />
        <span>{compact ? 'Preview' : 'PRO Preview'}</span>
      </span>
    );
  }

  if (accessLevel === 'PRO_DEMO_ACCESS') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
        <Sparkles className="h-3 w-3" />
        <span>{compact ? 'PRO Demo' : 'PRO Demo Access'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
      <Lock className="h-3 w-3 text-amber-500" />
      <span>{compact ? 'PRO' : 'PRO Locked'}</span>
    </span>
  );
}

export function ProBrandBadge({ label = 'PRO' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
      <Crown className="h-3 w-3 text-amber-500" />
      <span>{label}</span>
    </span>
  );
}

export function ContentStatusBadge({ status }: { status: CourseContentStatus }) {
  if (status === 'COMPLETE') {
    return (
      <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
        Full Course Available
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
      Curriculum Preview
    </span>
  );
}
