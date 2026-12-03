# Homepage Architecture (Phase 7)

CodeOrbit's public homepage (`/`) is a modular Next.js App Router page (`apps/web/src/app/page.tsx`) composed of seven focused components under `apps/web/src/components/home/`:

1. `PublicHeader.tsx`: Sticky header with CodeOrbit logo, active-route navigation (`Home`, `Compiler`, `SQL IDE`, `Web Playground`, `Code Visualizer`, `Learning · Soon`), Light/Dark theme toggle (`@custom-variant dark` in `globals.css`), `Start Coding` CTA, and accessible mobile navigation drawer.
2. `HeroSection.tsx`: Headline (`"Learn to Code. Write. Run. Understand."`), supporting copy, `Start Coding` (`/compiler/python`) and `Explore Tools` (`#tools`) CTAs, and an original workspace preview card.
3. `ToolsShowcase.tsx`: 5 interactive tool cards linking directly to `/compiler/python`, `/sql`, `/playground/web`, and `/visualizer`.
4. `LanguagesSection.tsx`: Displays all 10 verified compiler languages from `SUPPORTED_LANGUAGES` (`/compiler/[id]`) and explicitly badges `Python` & `JavaScript` with `+ Visualizer`.
5. `BenefitsAndSteps.tsx`: 6 real implemented platform benefits and a 3-step `How It Works` guide.
6. `GettingStartedExample.tsx`: Python `stdin`/`stdout` example linking to `/compiler/python` and `/visualizer`.
7. `PublicFooter.tsx`: Brand summary, tool links, 10 compiler links, About section, and dynamic copyright year.
