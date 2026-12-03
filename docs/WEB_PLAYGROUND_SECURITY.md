# Web Playground Security Controls

1. **Iframe Sandboxing (`sandbox="allow-scripts"`):**
   - `allow-same-origin` is **omitted**, giving the preview an opaque `null` origin so user JavaScript **cannot** access `parent.document`, `parent.localStorage`, `document.cookie`, or authenticated same-origin APIs.
   - `allow-top-navigation`, `allow-popups`, and `allow-downloads` are **omitted**, preventing the preview from redirecting or spawning popups from the parent app.
2. **Tag Breakout Prevention:** `buildPreviewDocument()` escapes `</style>` and `</script>` inside user CSS/JS before embedding.
3. **Strict `postMessage` Validation:** Parent listener verifies `event.source === iframeRef.current.contentWindow`, `event.data.channelId === activeChannelId`, and validates payload structure with `PreviewConsoleMessageSchema` (Zod).
4. **Known Browser Sandbox Limitations:** Client-side browser sandboxing cannot prevent CPU-bound infinite loops (`while(true){}`) inside the iframe from slowing down the user's browser tab, nor does it isolate against browser engine zero-day vulnerabilities.
