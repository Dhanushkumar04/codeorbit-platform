# Free Product Feature Inventory (CodeOrbit Free Tier)

**Reference Platform:** `https://www.programiz.com/` (plus free public tools on `https://programiz.pro/`)  
**Classification:** `FREE` (accessible without paid subscription; some persistence/saving features require free account sign-in).

---

## A1. Public Homepage
- **Reference URL:** `https://www.programiz.com/`
- **Product Category:** Marketing & Discovery
- **Observed Behavior:** Responsive landing page with top navigation (`Online Compilers` mega-menu, `Tutorials` mega-menu, Search bar, `PRO` CTA), Hero section with 18 compiler cards, 17 tutorial language cards (`Learn programming step by step`), value proposition pillars (`Why Programiz?`), and 4-column footer (`Online Compilers`, `Tutorials`, `Examples`, `Company`).
- **Required Pages:** `/`
- **Required Frontend Components:** `Navbar`, `MegaMenuCompilers`, `MegaMenuTutorials`, `GlobalSearchBar`, `HeroSection`, `CompilerDirectoryGrid`, `TutorialDirectoryGrid`, `FeaturePillars`, `ProPromoBanner`, `Footer`, `MobileDrawerNav`.
- **Backend Requirements:** Dynamic catalog/language metadata API, search endpoint.
- **Database Requirements:** `programming_languages`, `tutorials`, `compiler_configs`.
- **Dependencies:** Design system, Search service.
- **Testing Criteria:** All 18+ compiler links and 17 tutorial links resolve to working pages; responsive layout verified at desktop (`1440px`), tablet (`768px`), mobile (`375px`).

## A2. Free Online Compiler Directory
- **Reference URL:** `https://www.programiz.com/online-compiler/` and `/<lang>/online-compiler/`
- **Product Category:** Online Compilers
- **Observed Behavior:** Left sidebar switcher listing **19 languages**: Python, R, SQL, HTML/CSS, Java, Kotlin, C, C++, C#, JavaScript, TypeScript, Go, Rust, Scala, Dart, Ruby, PHP, Swift, React. Default `/online-compiler/` loads Python. Dedicated 3-pane layouts for SQL and HTML/CSS.
- **Required Pages:** `/compiler`, `/compiler/[language]`
- **Required Frontend Components:** `CompilerSidebarSwitcher`, `LanguageBadge`, `CompilerLayoutShell`.
- **Backend Requirements:** Modular language registry (`compiler-adapters`), returning only languages with active execution engines.
- **Database Requirements:** `programming_languages`, `sample_programs`.
- **Dependencies:** Isolated Execution Worker service.
- **Testing Criteria:** Every listed language executes or previews real code; unavailable languages are hidden or clearly marked unavailable.

## A3. Compiler Features
- **Reference URL:** `https://www.programiz.com/python-programming/online-compiler/`, `/sql/online-compiler/`, `/html/online-compiler/`
- **Product Category:** Code Editor & Execution
- **Observed Behavior:**
  - Standard languages: Monaco/Ace editor with syntax highlighting, line numbers, `Run` button, `Output` terminal (stdout/stderr + interactive stdin), `Shell` tab (Python REPL with `Restart shell`), `Share code` (shortlink modal), `More options` (`Light/Dark mode`, `Full screen`, `Restore code`, `Download`, `Packages` list on Python).
  - SQL: Schema tree, Input SQL + Output table, Available Tables live preview.
  - HTML/CSS/JS: Multi-file tree (`index.html`, `style.css`, `script.js`), New File/Folder, ZIP download, live sandboxed `Browser` iframe + interactive `Console`.
- **Required Pages:** `/compiler/[language]`
- **Required Frontend Components:** `CodeEditor` (Monaco), `OutputTerminal`, `InteractiveShell`, `ShareSnippetModal`, `EditorToolbar`, `PackagesModal`, `SqlSchemaExplorer`, `SqlTablePreview`, `HtmlPreviewPane`, `WebConsolePane`.
- **Backend Requirements:** Execution job queue, isolated container/sandbox runner, snippet CRUD & shortlink generator (`/api/snippets`).
- **Database Requirements:** `code_snippets`, `execution_logs`.
- **Dependencies:** Execution Worker, Redis/Job Queue (or local worker pool).
- **Testing Criteria:** Run, stdin input, error stderr, theme toggle, download, restore sample, and share link round-trip all pass.

## A4. Free Programming Tutorials
- **Reference URL:** `https://www.programiz.com/python-programming`, `/python-programming/for-loop`
- **Product Category:** Tutorials & Documentation
- **Observed Behavior:** 17 language/CS tracks (Python, JS, SQL, DSA, Java, C, C++, C#, HTML, CSS, TypeScript, Go, Kotlin, Swift, Rust, Ruby, R). Hub page shows curriculum chapters + `Run Online` + `First Program`. Lesson page has 11-chapter collapsible left sidebar with completion icons, slide-over on-page TOC drawer, syntax blocks, runnable example blocks (`Copy`, `Run Code`, `Visualize`, static `Output`), Like/Dislike, `Previous`/`Next` lesson cards, and `Related Tutorials`.
- **Required Pages:** `/tutorials`, `/tutorials/[language]`, `/tutorials/[language]/[slug]`
- **Required Frontend Components:** `TutorialHub`, `ChapterAccordionSidebar`, `FloatingTocDrawer`, `LessonContentRenderer`, `RunnableCodeBlock`, `LessonFeedbackWidget`, `PrevNextNav`, `RelatedTutorialsGrid`.
- **Backend Requirements:** Tutorial & lesson read APIs, reading progress persistence (for signed-in users), helpfulness feedback endpoint.
- **Database Requirements:** `tutorials`, `tutorial_lessons`, `tutorial_examples`, `lesson_progress`, `bookmarks`.
- **Dependencies:** Compiler (`Run Code` deep-link), Visualizer (`Visualize` deep-link).
- **Testing Criteria:** TOC navigation, Prev/Next links, runnable snippet execution, and bookmarking work end-to-end.

## A5. Reference Materials
- **Reference URL:** `https://www.programiz.com/python-programming/methods`, `/methods/built-in`, `/methods/built-in/print`
- **Product Category:** Language Reference
- **Observed Behavior:** 5-tab language sub-nav (`TUTORIALS`, `PRO COURSES`, `EXAMPLES`, `REFERENCES`, `COMPILER`). Grouped cards (`Built-in Functions`, `Dictionary`, `List`, `Set`, `String`, `Tuple Methods`). Searchable category index (e.g., 68 built-in functions). Detail page with Syntax, Parameters, Return Value, Examples with `Run Code`/`Visualize`, and sidebar list.
- **Required Pages:** `/tutorials/[language]/references`, `/tutorials/[language]/references/[category]`, `/tutorials/[language]/references/[category]/[slug]`
- **Required Frontend Components:** `LanguageSubNav`, `ReferenceCategoryGrid`, `ReferenceSearchBar`, `ReferenceDetailLayout`, `ParameterTable`.
- **Backend Requirements:** Reference search & filter API.
- **Database Requirements:** `reference_categories`, `reference_entries`.
- **Dependencies:** Tutorials module, Compiler module.
- **Testing Criteria:** Search filters reference entries accurately; detail pages render syntax/parameters/examples cleanly.

## A6. Example Libraries
- **Reference URL:** `https://www.programiz.com/python-programming/examples`, `/examples/add-number`
- **Product Category:** Code Examples
- **Observed Behavior:** 5-tab language sub-nav (`EXAMPLES` active), `Popular Examples` cards, category filter sidebar (e.g., 8 categories, 98 numbered Python examples), detail page with prerequisite topic links, multiple examples with `Copy`/`Run Code`/`Visualize`/static `Output`, and `Related Examples`.
- **Required Pages:** `/tutorials/[language]/examples`, `/tutorials/[language]/examples/[slug]`
- **Required Frontend Components:** `ExamplesDirectory`, `ExampleCategorySidebar`, `ExampleDetailView`, `RelatedExamplesGrid`.
- **Backend Requirements:** Filterable examples API by language and category.
- **Database Requirements:** `code_examples`, `example_categories`.
- **Dependencies:** Tutorials, Compiler.
- **Testing Criteria:** Category filtering updates example list; clicking `Run Code` opens compiler preloaded with the example.

## A7. Free Code Visualizer Access
- **Reference URL:** `https://www.programiz.com/python-programming/online-compiler/` (Visualize button) & `https://programiz.pro/code-visualizer/python`
- **Product Category:** Execution Visualization
- **Observed Behavior:** Publicly usable **without login or PRO subscription** for supported languages (Python & C on `programiz.com`; Python, DSA, C, Java, JS, SQL on `programiz.pro/code-visualizer/*`). Features: `Prev`, `Run all`/`Pause`, `Next`, step timeline (`Step X of Y`), playback speed (`1x`), plain-English explanation panel, interactive `stdin` prompt on `input()`, `Output` panel, and zoomable/pannable Call Stack & Memory Diagram canvas (`Main Block`, stack frames, variables, return/call arrows).
- **Required Pages:** `/visualizer`, `/visualizer/[language]` (and inline mode inside `/compiler/[language]`)
- **Required Frontend Components:** `VisualizerWorkspace`, `StepTimelineBar`, `PlaybackControls`, `CodeHighlightPane`, `StepExplanationCard`, `MemoryGraphCanvas`, `VariableInspector`, `InteractiveStdinPrompt`.
- **Backend Requirements:** Instrumented execution tracer (e.g., Python `sys.settrace` / `bdb` sandboxed tracer, C GDB/MI or instrumented interpreter, JS AST/debugger tracer) returning structured step frames.
- **Database Requirements:** `visualizer_presets`, `execution_traces` (ephemeral/cached).
- **Dependencies:** Isolated Execution Worker.
- **Testing Criteria:** Genuine step-by-step trace generated from actual code execution; recursive calls create/pop real stack frames; `input()` pauses and resumes trace accurately.

## A8. Global Search
- **Reference URL:** `https://www.programiz.com/search/python`
- **Product Category:** Search & Discovery
- **Observed Behavior:** Header search bar submits to `/search?q=<query>` with paginated results, category badges, and content snippets.
- **Required Pages:** `/search`
- **Required Frontend Components:** `GlobalSearchBar`, `SearchResultsPage`, `SearchFilters`, `Pagination`.
- **Backend Requirements:** Full-text search across tutorials, lessons, references, examples, compilers, courses, challenges, projects.
- **Database Requirements:** PostgreSQL `tsvector` / GIN full-text indexes.
- **Dependencies:** All content modules.
- **Testing Criteria:** Returns relevant ranked results; filters by category/difficulty; handles empty state gracefully.
