'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Editor, { DiffEditor } from '@monaco-editor/react';
import {
  Check,
  History,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import type { AiPublicStatus } from '@codeorbit/ai';
import {
  AI_LAB_ACTIONS,
  AiLabAction,
  AiLabActionResult,
  AiLabSessionRecord,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

const LANGUAGES = [
  { id: 'python', label: 'Python', starter: 'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("CodeOrbit"))\n' },
  { id: 'javascript', label: 'JavaScript', starter: 'function greet(name) {\n  return `Hello, ${name}!`;\n}\nconsole.log(greet("CodeOrbit"));\n' },
  { id: 'typescript', label: 'TypeScript', starter: 'function greet(name: string): string {\n  return `Hello, ${name}!`;\n}\nconsole.log(greet("CodeOrbit"));\n' },
  { id: 'java', label: 'Java', starter: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, CodeOrbit!");\n  }\n}\n' },
  { id: 'cpp', label: 'C++', starter: '#include <iostream>\nint main() {\n  std::cout << "Hello, CodeOrbit!" << std::endl;\n  return 0;\n}\n' },
  { id: 'c', label: 'C', starter: '#include <stdio.h>\nint main() {\n  printf("Hello, CodeOrbit!\\n");\n  return 0;\n}\n' },
  { id: 'go', label: 'Go', starter: 'package main\nimport "fmt"\nfunc main() {\n  fmt.Println("Hello, CodeOrbit!")\n}\n' },
  { id: 'rust', label: 'Rust', starter: 'fn main() {\n  println!("Hello, CodeOrbit!");\n}\n' },
  { id: 'php', label: 'PHP', starter: '<?php\necho "Hello, CodeOrbit!\\n";\n' },
  { id: 'csharp', label: 'C#', starter: 'using System;\nclass Program {\n  static void Main() {\n    Console.WriteLine("Hello, CodeOrbit!");\n  }\n}\n' },
];

const ACTION_LABELS: Record<AiLabAction, string> = {
  generate: 'Generate Code',
  explain: 'Explain Code',
  debug: 'Debug Code',
  refactor: 'Refactor Code',
  optimize: 'Optimize Code',
  tests: 'Generate Tests',
  convert: 'Convert Language',
  docs: 'Generate Docs',
  review: 'Code Review',
  fix_error: 'Fix Compiler Error',
};

export function AiLabWorkspaceClient({ initialSessionId }: { initialSessionId?: string }) {
  const [aiStatus, setAiStatus] = useState<AiPublicStatus | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>(initialSessionId);
  const [title, setTitle] = useState('Untitled AI Lab Session');
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(LANGUAGES[0].starter);
  const [action, setAction] = useState<AiLabAction>('explain');
  const [targetLanguage, setTargetLanguage] = useState('javascript');
  const [prompt, setPrompt] = useState('');
  const [runningAi, setRunningAi] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [aiResult, setAiResult] = useState<AiLabActionResult | null>(null);
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'editor' | 'ai' | 'output'>('editor');

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { status?: AiPublicStatus } | null) => {
        if (d?.status) setAiStatus(d.status);
      })
      .catch(() => {});

    if (initialSessionId) {
      fetch(`/api/ai-lab/sessions/${encodeURIComponent(initialSessionId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { session?: AiLabSessionRecord } | null) => {
          if (d?.session) {
            setSessionId(d.session.id);
            setTitle(d.session.title);
            setLanguage(d.session.language);
            setCode(d.session.sourceCode);
          }
        })
        .catch(() => {});
    }
  }, [initialSessionId]);

  async function handleSaveSession() {
    setError(null);
    if (sessionId) {
      const res = await fetch(`/api/ai-lab/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, language, sourceCode: code }),
      });
      if (!res.ok) setError('Failed to update session.');
    } else {
      const res = await fetch('/api/ai-lab/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, language, sourceCode: code }),
      });
      if (res.ok) {
        const d = (await res.json()) as { session: AiLabSessionRecord };
        setSessionId(d.session.id);
      } else {
        setError('Failed to save session.');
      }
    }
  }

  async function handleRunAi() {
    setRunningAi(true);
    setError(null);
    try {
      const res = await fetch('/api/ai-lab/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          action,
          language,
          sourceCode: code,
          prompt: prompt.trim() || undefined,
          compilerOutput: output || undefined,
          targetLanguage: action === 'convert' ? targetLanguage : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        result?: AiLabActionResult;
        error?: string;
      };
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'AI Lab action failed.');
      }
      setAiResult(data.result);
      if (data.result.proposedCode) {
        setPendingCode(data.result.proposedCode);
      }
      setMobileTab('ai');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setRunningAi(false);
    }
  }

  async function handleRunCode() {
    setRunningCode(true);
    setOutput('Running via Judge0...');
    setMobileTab('output');
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, sourceCode: code, stdin: '' }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        stdout?: string;
        stderr?: string;
        compile_output?: string;
        error?: string;
      };
      const combined = [data.compile_output, data.stderr, data.stdout, data.error]
        .filter(Boolean)
        .join('\n')
        .trim();
      setOutput(combined || '(no output)');
    } catch {
      setOutput('Execution request failed.');
    } finally {
      setRunningCode(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 min-w-0 mx-auto max-w-7xl w-full px-4 py-6 sm:px-6 space-y-4">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-extrabold">AI Lab</h1>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Session title"
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium"
            />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Programming language"
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRunCode}
              disabled={runningCode}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{runningCode ? 'Running...' : 'Run Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold hover:border-indigo-500"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const found = LANGUAGES.find((l) => l.id === language);
                setCode(found?.starter ?? '');
                setPendingCode(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <Link
              href="/ai-lab/history"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs"
            >
              <History className="h-3.5 w-3.5" />
              <span>History</span>
            </Link>
          </div>
        </div>

        {aiStatus && !aiStatus.configured && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
            AI Provider Not Configured — {aiStatus.reason} You can still edit and run code via Judge0.
          </div>
        )}

        {/* Mobile Tabs */}
        <div className="flex gap-2 lg:hidden">
          {(['editor', 'ai', 'output'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMobileTab(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                mobileTab === t
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Workspace Grid */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Code / Diff Editor */}
          <div
            className={`${
              mobileTab === 'editor' ? 'block' : 'hidden'
            } lg:block lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden`}
          >
            {pendingCode !== null ? (
              <div className="space-y-0">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-500/10 border-b border-indigo-500/30 px-3 py-2 text-xs">
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                    Diff Preview — Review proposed changes before applying
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCode(pendingCode);
                        setPendingCode(null);
                      }}
                      className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-white font-semibold"
                    >
                      <Check className="h-3 w-3" />
                      <span>Accept Changes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingCode(null)}
                      className="inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-white font-semibold"
                    >
                      <X className="h-3 w-3" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
                <DiffEditor
                  height="420px"
                  language={language === 'cpp' ? 'cpp' : language}
                  original={code}
                  modified={pendingCode}
                  theme="vs-dark"
                  keepCurrentOriginalModel={true}
                  keepCurrentModifiedModel={true}
                  options={{ readOnly: true, minimap: { enabled: false } }}
                />
              </div>
            ) : (
              <Editor
                height="460px"
                language={language === 'cpp' ? 'cpp' : language}
                value={code}
                onChange={(v) => setCode(v ?? '')}
                theme="vs-dark"
                options={{ minimap: { enabled: false }, fontSize: 13 }}
              />
            )}
          </div>

          {/* AI Assistant Panel */}
          <div
            className={`${
              mobileTab === 'ai' ? 'block' : 'hidden'
            } lg:block lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3`}
          >
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span>AI Coding Assistant</span>
            </h2>

            <div className="grid gap-2 sm:grid-cols-2">
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as AiLabAction)}
                aria-label="AI Lab Action"
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
              >
                {AI_LAB_ACTIONS.map((a) => (
                  <option key={a} value={a}>
                    {ACTION_LABELS[a]}
                  </option>
                ))}
              </select>

              {action === 'convert' && (
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  aria-label="Target Language"
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      To {l.label}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Optional instructions (e.g., 'Find the second-largest number in a list')..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />

            <button
              type="button"
              onClick={handleRunAi}
              disabled={runningAi}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {runningAi ? 'Processing...' : `Run ${ACTION_LABELS[action]}`}
            </button>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            {aiResult && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 space-y-2 max-h-64 overflow-y-auto">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">
                  {ACTION_LABELS[aiResult.action]} · {aiResult.provider}/{aiResult.model}
                </p>
                <p className="text-xs whitespace-pre-wrap">{aiResult.explanation}</p>
              </div>
            )}
          </div>
        </div>

        {/* Execution Output */}
        <div
          className={`${
            mobileTab === 'output' ? 'block' : 'hidden'
          } lg:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4`}
        >
          <p className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
            Execution Output (Judge0)
          </p>
          <pre className="text-xs whitespace-pre-wrap font-mono min-h-[48px]">
            {output || 'Click "Run Code" to execute your code safely.'}
          </pre>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
