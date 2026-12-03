function escapeClosingTag(content: string, tagName: string): string {
  const regex = new RegExp(`</${tagName}`, 'gi');
  return content.replace(regex, `<\\/${tagName}`);
}

export function normalizeAssetRef(ref: string): string {
  return ref
    .trim()
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .split('?')[0]
    .split('#')[0];
}

export function buildMultiFilePreviewDocument(params: {
  files: Record<string, string>;
  channelId: string;
}): string {
  const { files, channelId } = params;
  const entryPath =
    'index.html' in files
      ? 'index.html'
      : Object.keys(files).find((k) => k.toLowerCase().endsWith('.html'));

  if (!entryPath) {
    return `<!DOCTYPE html><html><body style="font-family:system-ui;padding:2rem;background:#0f172a;color:#f8fafc;"><h2>No HTML entry point found</h2><p>Create an <code>index.html</code> file to preview your project.</p></body></html>`;
  }

  let html = files[entryPath] ?? '';
  const missingAssets: string[] = [];

  // Replace <link rel="stylesheet" href="..."> with inline <style> for local project CSS
  html = html.replace(
    /<link\b[^>]*href=["']([^"']+)["'][^>]*>/gi,
    (fullTag, href: string) => {
      if (!/rel=["']?stylesheet["']?/i.test(fullTag)) return fullTag;
      if (/^https?:\/\//i.test(href)) return fullTag;

      const resolved = normalizeAssetRef(href);
      if (resolved in files) {
        const safeCss = escapeClosingTag(files[resolved], 'style');
        return `<style data-file="${resolved}">\n${safeCss}\n</style>`;
      }
      missingAssets.push(`Missing stylesheet: ${href}`);
      return `<!-- Missing stylesheet: ${href} -->`;
    }
  );

  // Replace <script src="..."></script> with inline <script> for local project JS
  html = html.replace(
    /<script\b[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi,
    (fullTag, src: string) => {
      if (/^https?:\/\//i.test(src)) return fullTag;

      const resolved = normalizeAssetRef(src);
      if (resolved in files) {
        const safeJs = escapeClosingTag(files[resolved], 'script');
        return `<script data-file="${resolved}">\n${safeJs}\n</script>`;
      }
      missingAssets.push(`Missing script: ${src}`);
      return `<!-- Missing script: ${src} -->`;
    }
  );

  // Build in-memory JSON/TXT virtual asset map for fetch("./data/...") inside sandbox
  const virtualAssets: Record<string, string> = {};
  for (const [filePath, content] of Object.entries(files)) {
    if (filePath.endsWith('.json') || filePath.endsWith('.txt')) {
      virtualAssets[filePath] = content;
    }
  }

  const bridgeScript = `<script>
    (function () {
      var CHANNEL_ID = ${JSON.stringify(channelId)};
      var VIRTUAL_FILES = ${JSON.stringify(virtualAssets)};
      var MISSING_ASSETS = ${JSON.stringify(missingAssets)};

      function formatArg(val) {
        if (typeof val === 'string') return val;
        if (val instanceof Error) return val.name + ': ' + val.message;
        try { return JSON.stringify(val); } catch (e) { return String(val); }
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
          if (typeof orig === 'function') orig.apply(console, arguments);
        };
      });
      window.addEventListener('error', function (event) {
        var msg = event.message || 'Uncaught runtime error';
        if (event.lineno) msg += ' (line ' + event.lineno + ')';
        send('error', [msg]);
      });
      window.addEventListener('unhandledrejection', function (event) {
        send('error', ['Unhandled Promise Rejection: ' + formatArg(event.reason)]);
      });

      // Virtual fetch resolver for local .json / .txt project assets
      var origFetch = window.fetch;
      window.fetch = function (resource, init) {
        if (typeof resource === 'string' && !/^https?:\\/\\//i.test(resource)) {
          var key = resource.trim().replace(/^\\.\\//, '').replace(/^\\/+/, '').split('?')[0];
          if (Object.prototype.hasOwnProperty.call(VIRTUAL_FILES, key)) {
            var body = VIRTUAL_FILES[key];
            var mime = key.endsWith('.json') ? 'application/json' : 'text/plain';
            return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': mime } }));
          }
        }
        return origFetch ? origFetch(resource, init) : Promise.reject(new Error('Network disabled in sandbox'));
      };

      MISSING_ASSETS.forEach(function (msg) { send('warn', [msg]); });
    })();
  </script>`;

  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (m) => `${m}\n${bridgeScript}`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${bridgeScript}
</head>
<body>
${html}
</body>
</html>`;
}
