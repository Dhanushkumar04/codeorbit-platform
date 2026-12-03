'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import {
  PreviewConsoleMessageSchema,
  buildPreviewDocument,
} from '@/lib/playground/buildPreviewDocument';
import {
  ViewportMode,
  useWebPlaygroundStore,
} from '@/features/playground/store/useWebPlaygroundStore';

const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

export function WebPreviewPane() {
  const {
    committedHtml,
    committedCss,
    committedJs,
    channelId,
    runNonce,
    viewport,
    setViewport,
    refreshPreview,
    appendLog,
  } = useWebPlaygroundStore();

  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const srcDoc = useMemo(
    () =>
      buildPreviewDocument({
        html: committedHtml,
        css: committedCss,
        js: committedJs,
        channelId,
      }),
    [committedHtml, committedCss, committedJs, channelId]
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from our active sandboxed iframe instance
      if (
        !iframeRef.current?.contentWindow ||
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      const parsed = PreviewConsoleMessageSchema.safeParse(event.data);
      if (!parsed.success) return;
      if (parsed.data.channelId !== channelId) return;

      appendLog({
        level: parsed.data.level,
        message: parsed.data.args.join(' '),
        timestamp: parsed.data.timestamp,
      });
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [channelId, appendLog]);

  return (
    <section
      aria-label="Live Webpage Preview"
      className="flex h-full flex-col bg-slate-900/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-1.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Browser Preview
        </span>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Responsive viewport size"
            className="flex items-center gap-1 rounded-md bg-slate-800 p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Desktop preview"
              title="Desktop (100%)"
              className={`rounded px-2 py-1 text-xs ${
                viewport === 'desktop'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              aria-label="Tablet preview"
              title="Tablet (768px)"
              className={`rounded px-2 py-1 text-xs ${
                viewport === 'tablet'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Mobile preview"
              title="Mobile (375px)"
              className={`rounded px-2 py-1 text-xs ${
                viewport === 'mobile'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={refreshPreview}
            aria-label="Refresh preview"
            title="Refresh preview"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-stretch justify-center overflow-auto bg-slate-950/80 p-2">
        <iframe
          key={runNonce}
          ref={iframeRef}
          title="CodeOrbit Live Preview"
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          style={{ width: VIEWPORT_WIDTHS[viewport] }}
          className="h-full max-w-full rounded-md border border-slate-800 bg-white transition-[width] duration-200"
        />
      </div>
    </section>
  );
}
