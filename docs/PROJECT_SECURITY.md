# Multi-File Project Security Controls

1. **Path Traversal Prevention:** `validateProjectPath` and `validateFolderPath` reject `..`, `.`, leading/trailing `/`, backslashes `\`, null bytes, and disallowed extensions.
2. **ZIP Import Hardening (`importProjectFromZip`):** Rejects corrupted ZIPs, rejects paths containing `..`, `/`, or `\`, skips unsupported extensions/OS metadata, and enforces `40` files / `100 KB` file / `512 KB` project caps.
3. **Access Control (`GET` / `PUT` / `DELETE /api/projects/[id]`):**
   - `PRIVATE` projects return `403 Forbidden` to non-owners.
   - `PUT` and `DELETE` return `403 Forbidden` to non-owners.
   - `owner_token_hash` is stored as SHA-256 and never returned in API responses.
4. **Rate Limiting:** Per-IP sliding-window rate limits (`25 req / 60s`) on project creation and update routes.
5. **Iframe Sandbox Preserved:** `<iframe sandbox="allow-scripts">` remains strictly isolated without `allow-same-origin` or `allow-top-navigation`.
