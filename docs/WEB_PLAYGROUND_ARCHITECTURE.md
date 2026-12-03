# Web Playground Architecture (Phase 4)

CodeOrbit's HTML/CSS/JavaScript Live Playground (`/playground/web`) runs 100% client-side inside an isolated browser sandbox—requiring zero external execution APIs.

## Architecture Flow
1. **Editors (`WebEditorPane.tsx`):** Three independent Monaco Editor tabs (`HTML`, `CSS`, `JavaScript`) backed by Zustand (`useWebPlaygroundStore.ts`) with `localStorage` persistence, template selector (`8` working templates in `packages/shared/src/webPlayground.ts`), font size selector, and per-tab Copy.
2. **Document Generator (`buildPreviewDocument.ts`):** Combines `html`, `css`, and `js` into a complete `<!DOCTYPE html>` document, escapes `</style>` and `</script>` tags, and injects a console/error bridge with a unique per-run `channelId`.
3. **Sandboxed Preview (`WebPreviewPane.tsx`):** Renders the generated document in `<iframe sandbox="allow-scripts" srcDoc={...}>` with responsive viewport modes (`Desktop` `100%`, `Tablet` `768px`, `Mobile` `375px`), debounced auto-run (`450ms`), manual `Run` (`Ctrl+Enter`), `Refresh`, and `Fullscreen` preview.
4. **Console (`WebConsolePane.tsx`):** Captures `console.log`, `console.info`, `console.warn`, `console.error`, `window.onerror`, and `unhandledrejection` via validated `postMessage` events.
