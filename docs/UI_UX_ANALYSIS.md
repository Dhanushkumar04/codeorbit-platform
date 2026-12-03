# UI/UX Analysis & Design System Specification (CodeOrbit)

## 1. Observed UX Patterns from Reference Platforms
- **Zero-Friction Utility First (`programiz.com`):** Compilers and tutorials load immediately without login walls. Navigation uses clean mega-menus (`Online Compilers`, `Tutorials`) and a prominent search bar.
- **Focused IDE Workspaces (`programiz.com` & `programiz.pro/ide`):**
  - Standard compilers use a 50/50 split (Editor left, Output/Shell right) with a narrow left language-switcher rail.
  - SQL uses a 3-pane layout (Schema tree | SQL Input + Output Table | Live Table Preview).
  - HTML/CSS/JS uses a 3-pane layout (File tree | Tabbed Editor | Browser Preview + Console).
  - Visualizer uses a 3-region layout (Timeline header | Code + Explanation + Output | Interactive Call Stack & Memory Diagram).
- **Interactive Learning (`programiz.pro`):** Split-screen pedagogy ("solve every concept yourself"), high-contrast dark mode for coding environments, clean light mode for long-form reading, and clear visual badges (`Popular`, `New!`, `Beginner/Intermediate/Advanced`, `XP`).

## 2. Original CodeOrbit Brand & Design System
- **Brand Name:** `CodeOrbit` (stored in a central `APP_CONFIG` so it can be rebranded via env/config).
- **Theme Support:** First-class **Light** and **Dark** themes persisted in `localStorage` + user profile settings (`next-themes` + CSS variables).
- **Color Tokens (Original Palette):**
  - Light Surface: `#FFFFFF` / `#F8FAFC`, Text: `#0F172A`, Border: `#E2E8F0`
  - Dark Surface (IDE/PRO): `#0B1120` / `#111827`, Elevated: `#1E293B`, Text: `#F8FAFC`, Border: `#334155`
  - Primary Brand Accent: Indigo/Electric Blue (`#4F46E5` / `#6366F1`)
  - Secondary Accent (Success/Run): Emerald (`#10B981`)
  - Warning/XP Accent: Amber (`#F59E0B`)
  - Error/Stderr: Rose (`#EF4444`)
- **Typography:** `Inter` (UI & prose) + `JetBrains Mono` (code editors, terminals, stack frames).
- **Core Reusable Components:**
  - `Button`, `Card`, `Badge`, `DropdownMenu`, `Modal/Dialog`, `Tabs`, `Tooltip`, `Toast`, `Breadcrumb`, `SearchInput`, `CodeBlock` (with Copy/Run/Visualize), `MonacoCodeEditor`, `ProgressBar`, `ProgressRing`, `DataTable`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorState`, `ResponsiveNavDrawer`.
- **Accessibility:** WCAG 2.1 AA contrast, visible `:focus-visible` rings, keyboard-navigable menus/tabs/visualizer timeline, semantic landmarks (`header`, `nav`, `main`, `aside`, `footer`).
