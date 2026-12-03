# Phase 0 — Reverse Engineering Analysis (REA) Research Report

**Target Product Name:** CodeOrbit (configurable)  
**Reference Platforms Studied:**
- **Free Platform:** `https://www.programiz.com/`
- **Premium & Institutional Platform:** `https://programiz.pro/` and `https://cdn.mk.programiz.pro/faq`

**Scope & Legal Compliance:**  
This research was conducted exclusively on publicly accessible pages without bypassing authentication, paywalls, or private APIs. No proprietary source code, branding, trademarks, illustrations, or copyrighted course text from Programiz / Parewa Labs Pvt. Ltd. will be copied. CodeOrbit will implement equivalent, original functionality with an original brand identity and design system.

---

## 1. Executive Summary

Programiz operates as a **two-domain, three-tier ecosystem**:

1. **Free Learning & Compiler Hub (`programiz.com`):**
   - Ad-supported public platform focused on **zero-friction utility**: 19 browser-based online compilers/editors, 17 structured language/CS tutorial tracks, searchable method/function reference libraries, 98+ example programs per language, and an inline Code Visualizer for Python and C.
   - No login required for compilers, tutorials, examples, references, or the basic Python/C Code Visualizer.
   - Acts as the top-of-funnel acquisition engine driving learners toward Programiz PRO.

2. **Interactive Premium Platform (`programiz.pro`):**
   - Subscription-based interactive learning environment (`1 month`, `6 months`, `1 year` plans; Razorpay/cards/UPI; 14-day refund policy).
   - Combines **113+ catalog items** across 12 categories (including AI, RAG, Python, JS, React, C, C++, Java, SQL, DSA, HTML/CSS, Go, TypeScript, Git), **11 Guided Learning Paths & Skill Tracks**, **2,000+ Coding Challenges** with XP and weekly leaderboards, **Skill Assessments**, **Interview Prep**, **Guided Portfolio Projects**, **Multi-file Playground (`/ide/*`)**, **sensAI** (contextual on-demand error/code AI mentor), **AI Lab**, and **two-tier Certificates** (Completion + Professional).
   - Marketing pages run on Next.js (`programiz.pro` / `cdn.mk.programiz.pro`), while authenticated course/challenge execution redirects to `app.programiz.pro` and playground persistence uses `api.playground.programiz.pro`.

3. **Institutional / Educators Offering (`programiz.pro/for-educators`):**
   - Targets bootcamps, schools, and universities via a 30-day pilot program.
   - Highlights persistent shareable Playgrounds (1-link clone/edit/submit), LMS integrations (Canvas, Blackboard, Moodle), Replit ZIP migration, Code Visualizer for teaching, and multi-seat license management.

---

## 2. Key Architectural & UX Observations

### 2.1 `programiz.com` (Free Product)
- **Header & Navigation:** Logo, `Online Compilers` mega-menu (18 languages), `Tutorials` mega-menu (language tabs + Popular Tutorials + Reference Materials), `Search tutorials & examples` (submits to `/search/<query>` with pagination; no live dropdown), and `Try Programiz PRO` CTA. Collapses to hamburger menu on mobile.
- **Compiler Variants:**
  - **Standard Language Compilers (17 languages):** 2-column split (Editor with `main.<ext>`, `Visualize` [Python & C only], `Run` | Right pane with `Output`, `Shell` [Python REPL only], `Clear` [JS], `Share code` [`pz.run/...` shortlink], `More options` [Theme, Fullscreen, Restore, Download, Packages modal on Python]).
  - **SQL Editor (`/sql/online-compiler/`):** Dedicated 3-pane IDE (Schema tree | Input SQL + Output table | Available Tables live preview).
  - **HTML/CSS Editor (`/html/online-compiler/`):** Dedicated 3-pane multi-file web IDE (`Files` tree with `index.html`, `style.css`, `script.js`, New File/Folder, ZIP download | Tabbed Editor | Live `Browser` iframe preview + interactive `Console`).
- **Tutorials, References & Examples:**
  - Language hub (`/python-programming`) lists curriculum chapters + `Run Python Online` + `Your First Python Program`.
  - Lesson pages (`/python-programming/for-loop`) have collapsible chapter accordion sidebar with check-circle progress icons, slide-over on-page TOC drawer, `Copy` / `Run Code` / `Visualize` / static `Output` blocks, Like/Dislike feedback, Prev/Next cards, and Related Tutorials.
  - References (`/python-programming/methods`) and Examples (`/python-programming/examples`) use a 5-tab language sub-nav (`TUTORIALS`, `PRO COURSES`, `EXAMPLES`, `REFERENCES`, `COMPILER`).

### 2.2 `programiz.pro` (PRO & Institutional)
- **Catalog (`/catalog`):** Faceted sidebar (`Search`, `Languages` with counts, `Levels`: Beginner/Intermediate/Advanced), type pills (`Courses`, `Guided paths`, `Projects`, `Skill assessments`, `Interview questions`), `Sort by` (`All`, `Newest`, `Most Popular`, `Duration`, `A-Z`, `Z-A`), and `Most popular` / `New on Programiz PRO` carousels.
- **Code Visualizer (`/code-visualizer/python`):** Publicly accessible without login! Supports Python, DSA, C, Java, JavaScript, SQL. Features step timeline (`Step X of Y`), `Prev`, `Run all`/`Pause`, `Next`, playback speed (`1x`), `Samples` dropdown, interactive `stdin` prompt when `input()` runs, plain-English step explanation, and a zoomable/pannable Call Stack & Memory Diagram canvas.
- **Online Playground (`/ide/python`):** Dark-theme multi-file IDE (`EXPLORER` tree, `Run`, `Output`, `Settings` modal for Font Size, Indentation, Word Wrap, Formatting, Code Completion). Pre-installed data science packages (`numpy`, `pandas`, `matplotlib`). Persistence (`PUT /api/projects/python`) requires authentication (`401 Unauthorized` when logged out).
- **Challenges (`/community-challenges/python`):** Filterable by Difficulty (`Very Easy` 10 XP, `Easy` 30 XP, `Medium` 50 XP, `Hard` 60 XP, `Expert` 70 XP), Status (`All`, `Solved`, `Attempted`, `Not Started`), and 61 topic tags. Includes `Pick a random challenge` and a live **Weekly Leaderboard**.
- **sensAI & AI Lab:** sensAI is an on-demand contextual AI mentor triggered via `"Fix Error"` next to compiler errors (explains in plain English, highlights line, shows diff) with unlimited usage on PRO. AI Lab provides hands-on AI/RAG courses (e.g., `RAG in Python: Build Every Step, Watch It Run`).
- **Auth & Boundaries:** `/login` supports Google, Email, Apple, GitHub. Course enrollment and challenge execution redirect to `app.programiz.pro` (not entered during public REA).

---

## 3. Workspace & REA Context

- `d:\Orbit\rea` contains the **REA (Reverse Engineer Anything)** v7.0.0 repository.
- For this web-platform REA, live browser inspection was performed against `https://www.programiz.com/`, `https://programiz.pro/`, and `https://cdn.mk.programiz.pro/faq`.
- Note on delivery target: The Master Prompt specifies a **Next.js + React + TypeScript + PostgreSQL + Prisma + isolated execution worker** architecture, while the final note mentions a **desktop application**. Our architecture proposal supports **both**: a Next.js full-stack web application that can optionally be packaged as a cross-platform desktop app via **Electron or Tauri** with local/containerized execution workers.
