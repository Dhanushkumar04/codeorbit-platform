# CodeOrbit

### All-in-One Interactive Programming & Learning Platform

CodeOrbit is a full-stack programming platform that combines online coding, interactive tutorials, code visualization, AI-powered assistance, and collaborative learning tools in one place.

Built with **Next.js, React, TypeScript, Tailwind CSS, and Monaco Editor**, it provides an integrated environment for developers, students, and educators to learn, practice, and build.

## Key Features

- **Multi-Language Compiler:** Write and execute code in 10 programming languages with custom input, compiler diagnostics, and execution metrics.
- **SQL Online IDE:** SQLite workspace with database explorer, SQL autocomplete, and multi-statement execution.
- **Web Playground:** Multi-file web editor with live preview, starter templates, ZIP import/export, and project sharing.
- **Code Visualizer:** Step-by-step Python and JavaScript execution with variable inspection and call stack visualization.
- **Interactive Learning:** 62 structured programming lessons across Python, C, C++, Java, and JavaScript.
- **Programming Reference:** 125 searchable documentation entries with syntax and runnable examples.
- **AI-Powered Learning:** AI Tutor, AI Lab, and SensAI with Gemini and OpenAI-compatible integrations.
- **Classroom & Management:** Educator tools, assignments, institutional management, authentication, and admin dashboard.
- **Practice & Gamification:** Coding challenges, projects, assessments, certificates, rewards, and learning streaks.

## Tech Stack

| Category | Technologies |
|---|---|
| Framework | Next.js (App Router) |
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Code Editor | Monaco Editor |
| Code Execution | Judge0 CE |
| Database | SQLite |
| AI Integration | Gemini, OpenAI-compatible APIs |
| Code Visualization | Acorn, Python sys.settrace |
| Architecture | Monorepo, npm Workspaces |

## Project Structure

```text
codeorbit-platform/
│
├── apps/
│   └── web/          # Main Next.js application
│
├── docs/             # Project documentation
│
├── packages/
│   ├── ai/           # AI provider integrations
│   └── shared/       # Shared utilities and modules
│
├── scripts/          # Development and utility scripts
│
├── .env.example      # Environment variable template
├── .gitignore
├── README.md
├── package.json
└── package-lock.json
```

## Getting Started

**Prerequisites:** Node.js 22.x and npm 11.x.

```bash
# Clone the repository
git clone https://github.com/Dhanushkumar04/codeorbit-platform.git

# Navigate to the project
cd codeorbit-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:3000** in your browser.

Configure the required environment variables using `.env.example` before running features that depend on external services such as Judge0 and AI providers.

## Developer

**Dhanush Kumar S.**

Computer Science and Engineering Graduate | Full Stack Developer

- **Portfolio:** https://dhanushkumar-cyan.vercel.app/
- **GitHub:** https://github.com/Dhanushkumar04
- **LinkedIn:** https://www.linkedin.com/in/dhanush-kumar-s-9b4632275/

---

<p align="center">
  <b>CodeOrbit – Learn. Code. Visualize. Build.</b>
</p>
