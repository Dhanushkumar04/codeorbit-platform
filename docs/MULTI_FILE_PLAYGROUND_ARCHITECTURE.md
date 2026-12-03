# Multi-File Playground Architecture (Phase 5)

CodeOrbit expands `/playground/web` into a full multi-file IDE with nested folders, multi-tab Monaco editing, ZIP import/export, SQLite persistence, and shareable URLs (`/playground/web/project/[projectId]`).

## Core Modules
1. **Shared Contracts & Templates (`packages/shared/src/multiFilePlayground.ts`):**
   - Path & folder validators (`validateProjectPath`, `validateFolderPath`), allowed extensions (`.html`, `.css`, `.js`, `.ts`, `.json`, `.txt`), and 5 multi-file starter projects (`Personal Portfolio`, `Calculator`, `To-Do Application`, `Responsive Landing Page`, `Weather UI`).
2. **Multi-File IDE UI (`apps/web/src/components/playground/*`):**
   - `FileExplorer.tsx`: Nested folder/file tree, create/rename/delete files & folders, extension icons.
   - `MultiFileEditorPane.tsx`: Multi-tab Monaco Editor with unsaved (`•`) indicators, close tabs, syntax highlighting per file, `Ctrl+Enter` Run, `Ctrl+S` Save.
   - `WebPreviewPane.tsx` & `WebConsolePane.tsx`: Sandboxed preview + validated `postMessage` console.
3. **Multi-File Preview Engine (`buildMultiFilePreview.ts`):**
   - Resolves `index.html`, inlines local `<link rel="stylesheet">` and `<script src="...">` references, logs warnings for missing local assets, and provides a virtual `fetch()` resolver for local `.json` / `.txt` files inside the `sandbox="allow-scripts"` iframe.
4. **ZIP Import/Export (`zipProject.ts`):** `JSZip` client-side export and validated import.
