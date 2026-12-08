'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  History,
  Menu,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { AiPublicStatus } from '@codeorbit/ai';
import {
  AiContextAttachment,
  AiConversationSummary,
  AiMessageRecord,
  TUTOR_MODES,
  TutorMode,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

const MODE_LABELS: Record<TutorMode, string> = {
  beginner: 'Beginner Mode',
  concept: 'Concept Explanation',
  debugging: 'Debugging Mode',
  interview: 'Interview Prep',
  code_review: 'Code Review',
  hint: 'Hint Mode',
  sql: 'SQL Tutor',
};

const SUGGESTED_QUESTIONS = [
  'Explain Python list comprehensions with a simple example.',
  'Why does my binary search loop infinitely?',
  'How do SQL INNER JOIN and LEFT JOIN differ?',
  'Give me a hint for Two Sum without spoiling the full code.',
];

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="rounded bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] text-indigo-700 dark:text-indigo-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function renderMessageContent(content: string, onCopyCode: (code: string) => void) {
  const segments = content.split(/(```[\s\S]*?```)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith('```') && seg.endsWith('```')) {
      const inner = seg.slice(3, -3);
      const firstNewline = inner.indexOf('\n');
      const lang = firstNewline > -1 ? inner.slice(0, firstNewline).trim() : '';
      const code = firstNewline > -1 ? inner.slice(firstNewline + 1) : inner;
      return (
        <div
          key={idx}
          className="my-2 overflow-hidden rounded-lg border border-slate-700 bg-slate-950 text-slate-100"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
            <span>{lang || 'code'}</span>
            <button
              type="button"
              onClick={() => onCopyCode(code)}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-800 hover:text-white"
            >
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
            <code>{code}</code>
          </pre>
        </div>
      );
    }

    const lines = seg.split(/\r?\n/);
    return (
      <div key={idx} className="space-y-1.5 text-sm leading-relaxed">
        {lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={lIdx} className="h-1" />;
          if (/^#{1,3}\s+/.test(trimmed)) {
            return (
              <h4 key={lIdx} className="font-bold text-slate-900 dark:text-white pt-1">
                {renderInlineMarkdown(trimmed.replace(/^#{1,3}\s+/, ''))}
              </h4>
            );
          }
          if (/^[-*]\s+/.test(trimmed)) {
            return (
              <div key={lIdx} className="flex items-start gap-2 pl-2">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span className="break-words">{renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ''))}</span>
              </div>
            );
          }
          return (
            <p key={lIdx} className="break-words">
              {renderInlineMarkdown(line)}
            </p>
          );
        })}
      </div>
    );
  });
}

export function AiTutorClient({
  initialConversationId,
  initialContext,
}: {
  initialConversationId?: string;
  initialContext?: AiContextAttachment | null;
}) {
  const [aiStatus, setAiStatus] = useState<AiPublicStatus | null>(null);
  const [conversations, setConversations] = useState<AiConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(initialConversationId ?? null);
  const [messages, setMessages] = useState<AiMessageRecord[]>([]);
  const [mode, setMode] = useState<TutorMode>('concept');
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [context, setContext] = useState<AiContextAttachment | null>(initialContext ?? null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const loadConversations = useCallback(async (q = '') => {
    const res = await fetch(`/api/ai-tutor/conversations${q ? `?search=${encodeURIComponent(q)}` : ''}`);
    if (res.ok) {
      const data = (await res.json()) as { conversations: AiConversationSummary[] };
      setConversations(data.conversations ?? []);
    }
  }, []);

  const loadConversation = useCallback(async (id: string) => {
    const res = await fetch(`/api/ai-tutor/conversations/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = (await res.json()) as {
        conversation: AiConversationSummary;
        messages: AiMessageRecord[];
      };
      setActiveConvId(data.conversation.id);
      setMode(data.conversation.mode);
      setMessages(data.messages);
      setError(null);
    }
  }, []);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { status?: AiPublicStatus } | null) => {
        if (d?.status) setAiStatus(d.status);
      })
      .catch(() => {});
    loadConversations();
    if (initialConversationId) {
      loadConversation(initialConversationId);
    }
  }, [initialConversationId, loadConversation, loadConversations]);

  async function handleSend(promptText?: string) {
    const text = (promptText ?? input).trim();
    if (!text || streaming) return;

    setError(null);
    if (!promptText) setInput('');

    const optimisticUser: AiMessageRecord = {
      id: `temp_user_${Date.now()}`,
      conversationId: activeConvId ?? 'pending',
      role: 'user',
      content: text,
      contextMetadata: context,
      createdAt: new Date().toISOString(),
    };
    const optimisticAssistantId = `temp_asst_${Date.now()}`;
    const optimisticAssistant: AiMessageRecord = {
      id: optimisticAssistantId,
      conversationId: activeConvId ?? 'pending',
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUser, optimisticAssistant]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/ai-tutor/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConvId ?? undefined,
          message: text,
          mode,
          context: context ?? undefined,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Failed to stream AI Tutor response.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let resolvedConvId = activeConvId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          const evt = JSON.parse(payload) as {
            type: 'meta' | 'delta' | 'done' | 'error';
            conversationId?: string;
            delta?: string;
            assistantMessage?: AiMessageRecord;
            error?: string;
          };

          if (evt.type === 'meta' && evt.conversationId) {
            resolvedConvId = evt.conversationId;
            setActiveConvId(evt.conversationId);
          } else if (evt.type === 'delta' && evt.delta) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === optimisticAssistantId ? { ...m, content: m.content + evt.delta } : m
              )
            );
          } else if (evt.type === 'done' && evt.assistantMessage) {
            setMessages((prev) =>
              prev.map((m) => (m.id === optimisticAssistantId ? evt.assistantMessage! : m))
            );
          } else if (evt.type === 'error') {
            throw new Error(evt.error || 'AI Tutor streaming error.');
          }
        }
      }

      if (resolvedConvId) {
        await loadConversations(search);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'AI Tutor request failed.');
        setMessages((prev) => prev.filter((m) => m.id !== optimisticAssistantId));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  async function handleRegenerate() {
    if (!activeConvId || streaming) return;
    setStreaming(true);
    setError(null);
    try {
      const res = await fetch('/api/ai-tutor/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: activeConvId }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || 'Failed to regenerate response.');
      }
      await loadConversation(activeConvId);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setStreaming(false);
    }
  }

  async function handleDeleteConversation(id: string) {
    const res = await fetch(`/api/ai-tutor/conversations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
      }
      await loadConversations(search);
    }
  }

  function handleCopy(text: string, id: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 min-w-0 mx-auto max-w-7xl w-full px-4 py-6 sm:px-6 flex flex-col lg:flex-row gap-6">
        {/* Mobile Sidebar Toggle */}
        <div className="flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold"
          >
            <Menu className="h-4 w-4" />
            <span>Conversations</span>
          </button>
          <div className="flex items-center gap-2">
            <Link
              href="/ai-tutor/history"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs"
            >
              <History className="h-3.5 w-3.5" />
              <span>History</span>
            </Link>
            <Link
              href="/ai-tutor/settings"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </Link>
          </div>
        </div>

        {/* Conversation Sidebar */}
        <aside
          className={`${
            mobileSidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-72 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Bot className="h-4 w-4 text-indigo-500" />
              <span>AI Tutor Chats</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveConvId(null);
                setMessages([]);
                setError(null);
                setMobileSidebarOpen(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>

          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadConversations(e.target.value);
              }}
              placeholder="Search chats..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>

          <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No saved conversations yet.</p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs ${
                    activeConvId === c.id
                      ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 font-semibold'
                      : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      loadConversation(c.id);
                      setMobileSidebarOpen(false);
                    }}
                    className="flex-1 text-left truncate"
                  >
                    {c.title}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete conversation"
                    onClick={() => handleDeleteConversation(c.id)}
                    className="opacity-60 hover:opacity-100 text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Main Chat Panel */}
        <section className="flex-1 min-w-0 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 overflow-hidden">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">CodeOrbit AI Tutor</h1>
              <p className="text-xs text-slate-500">
                Interactive programming mentor with 7 specialized learning modes
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="tutor-mode-select" className="sr-only">
                Tutor Mode
              </label>
              <select
                id="tutor-mode-select"
                value={mode}
                onChange={(e) => setMode(e.target.value as TutorMode)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold"
              >
                {TUTOR_MODES.map((m) => (
                  <option key={m} value={m}>
                    {MODE_LABELS[m]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Provider Unavailable Banner */}
          {aiStatus && !aiStatus.configured && (
            <div className="mx-4 mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">AI Provider Not Configured</p>
                <p className="mt-0.5">
                  {aiStatus.reason} Configure <code>GEMINI_API_KEY</code>, <code>OPENAI_API_KEY</code>, or{' '}
                  <code>AI_BASE_URL</code> on the server to enable live AI responses.
                </p>
              </div>
            </div>
          )}

          {/* Attached Context Pill */}
          {context && (
            <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-700 dark:text-indigo-300">
              <span className="truncate">
                Context: {context.language ? `${context.language} — ` : ''}
                {context.title}
              </span>
              <button
                type="button"
                aria-label="Remove context"
                onClick={() => setContext(null)}
                className="hover:text-indigo-900 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[360px]">
            {messages.length === 0 ? (
              <div className="py-8 text-center space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Ask a programming question, paste an error message, or pick a prompt below:
                </p>
                <div className="grid gap-2 sm:grid-cols-2 max-w-2xl mx-auto">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-left text-xs hover:border-indigo-500 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-4 space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-indigo-600/10 border border-indigo-500/20 ml-auto max-w-3xl'
                      : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-3xl'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
                    <span>{msg.role === 'user' ? 'You' : 'CodeOrbit AI Tutor'}</span>
                    {msg.role === 'assistant' && msg.content && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.content, msg.id)}
                        className="inline-flex items-center gap-1 hover:text-indigo-500"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {msg.content ? (
                      renderMessageContent(msg.content, (c) => handleCopy(c, `${msg.id}-code`))
                    ) : (
                      <span className="text-xs text-slate-400 animate-pulse">Thinking...</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {error && (
            <div className="mx-4 mb-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Input Bar */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2">
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask a question, paste code, or describe an error..."
                className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm resize-none"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              )}
            </div>
            {activeConvId && messages.length > 0 && !streaming && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-indigo-500"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Regenerate last response</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
