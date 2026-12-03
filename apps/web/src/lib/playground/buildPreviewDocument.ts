import { z } from 'zod';

export const PreviewConsoleMessageSchema = z.object({
  source: z.literal('codeorbit-web-preview'),
  channelId: z.string().min(1),
  level: z.enum(['log', 'info', 'warn', 'error']),
  args: z.array(z.string()),
  timestamp: z.number(),
});

export type PreviewConsoleMessage = z.infer<typeof PreviewConsoleMessageSchema>;

function escapeClosingTag(content: string, tagName: string): string {
  const regex = new RegExp(`</${tagName}`, 'gi');
  return content.replace(regex, `<\\/${tagName}`);
}

export function buildPreviewDocument(params: {
  html: string;
  css: string;
  js: string;
  channelId: string;
}): string {
  const safeCss = escapeClosingTag(params.css, 'style');
  const safeJs = escapeClosingTag(params.js, 'script');
  const channelLiteral = JSON.stringify(params.channelId);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>${safeCss}</style>
  <script>
    (function () {
      var CHANNEL_ID = ${channelLiteral};
      function formatArg(val) {
        if (typeof val === 'string') return val;
        if (val instanceof Error) return val.name + ': ' + val.message;
        try {
          return JSON.stringify(val);
        } catch (e) {
          return String(val);
        }
      }
      function send(level, args) {
        try {
          window.parent.postMessage({
            source: 'codeorbit-web-preview',
            channelId: CHANNEL_ID,
            level: level,
            args: Array.prototype.slice.call(args).map(formatArg),
            timestamp: Date.now()
          }, '*');
        } catch (e) {}
      }
      ['log', 'info', 'warn', 'error'].forEach(function (level) {
        var orig = console[level];
        console[level] = function () {
          send(level, arguments);
          if (typeof orig === 'function') {
            orig.apply(console, arguments);
          }
        };
      });
      window.addEventListener('error', function (event) {
        var msg = event.message || 'Uncaught runtime error';
        if (event.lineno) {
          msg += ' (line ' + event.lineno + ')';
        }
        send('error', [msg]);
      });
      window.addEventListener('unhandledrejection', function (event) {
        send('error', ['Unhandled Promise Rejection: ' + formatArg(event.reason)]);
      });
    })();
  </script>
</head>
<body>
${params.html}
<script>
${safeJs}
</script>
</body>
</html>`;
}
