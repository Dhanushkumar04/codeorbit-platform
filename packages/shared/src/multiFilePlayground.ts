import { z } from 'zod';

export const ALLOWED_EXTENSIONS = ['.html', '.css', '.js', '.ts', '.json', '.txt'] as const;
export const MAX_PROJECT_FILES = 40;
export const MAX_FILE_SIZE_BYTES = 100 * 1024; // 100 KB
export const MAX_PROJECT_SIZE_BYTES = 512 * 1024; // 512 KB

export const ProjectIdSchema = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{8,32}$/, 'Invalid project ID format');

export const ProjectVisibilitySchema = z.enum(['PUBLIC_READONLY', 'PRIVATE']);
export type ProjectVisibility = z.infer<typeof ProjectVisibilitySchema>;

export function validateProjectPath(rawPath: string): { valid: boolean; normalized: string; reason?: string } {
  const trimmed = rawPath.trim();
  if (!trimmed) return { valid: false, normalized: '', reason: 'Path cannot be empty.' };
  if (trimmed.includes('\\') || trimmed.includes('\0')) {
    return { valid: false, normalized: '', reason: 'Invalid characters in path.' };
  }
  if (trimmed.startsWith('/') || trimmed.endsWith('/')) {
    return { valid: false, normalized: '', reason: 'Path cannot start or end with /.' };
  }

  const segments = trimmed.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      return { valid: false, normalized: '', reason: 'Path traversal or empty segment is not allowed.' };
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(seg)) {
      return { valid: false, normalized: '', reason: `Invalid path segment: ${seg}` };
    }
  }

  const fileName = segments[segments.length - 1];
  const extMatch = fileName.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return {
      valid: false,
      normalized: '',
      reason: `Unsupported file extension "${ext || '(none)'}". Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`,
    };
  }

  return { valid: true, normalized: segments.join('/') };
}

export function validateFolderPath(rawPath: string): { valid: boolean; normalized: string; reason?: string } {
  const trimmed = rawPath.trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed) return { valid: false, normalized: '', reason: 'Folder name cannot be empty.' };
  if (trimmed.includes('\\') || trimmed.includes('\0')) {
    return { valid: false, normalized: '', reason: 'Invalid characters in folder path.' };
  }
  const segments = trimmed.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..' || !/^[a-zA-Z0-9._-]+$/.test(seg)) {
      return { valid: false, normalized: '', reason: `Invalid folder segment: ${seg}` };
    }
  }
  return { valid: true, normalized: segments.join('/') };
}

export function getMonacoLanguageForPath(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.html')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.js')) return 'javascript';
  if (lower.endsWith('.ts')) return 'typescript';
  if (lower.endsWith('.json')) return 'json';
  return 'plaintext';
}

export const ProjectPayloadSchema = z
  .object({
    title: z.string().trim().min(1, 'Project title is required').max(80),
    visibility: ProjectVisibilitySchema.default('PUBLIC_READONLY'),
    files: z.record(z.string(), z.string()),
    folders: z.array(z.string()).optional().default([]),
  })
  .superRefine((data, ctx) => {
    const entries = Object.entries(data.files);
    if (entries.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Project must contain at least one file.' });
      return;
    }
    if (entries.length > MAX_PROJECT_FILES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Project exceeds maximum of ${MAX_PROJECT_FILES} files.`,
      });
      return;
    }

    let totalBytes = 0;
    for (const [filePath, content] of entries) {
      const check = validateProjectPath(filePath);
      if (!check.valid) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: check.reason || `Invalid path: ${filePath}` });
        return;
      }
      const size = Buffer.byteLength(content, 'utf8');
      if (size > MAX_FILE_SIZE_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `File "${filePath}" exceeds 100KB limit.`,
        });
        return;
      }
      totalBytes += size;
    }

    if (totalBytes > MAX_PROJECT_SIZE_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Total project size exceeds 512KB limit.',
      });
    }
  });

export type ProjectPayload = z.infer<typeof ProjectPayloadSchema>;

export interface SavedProject {
  id: string;
  title: string;
  visibility: ProjectVisibility;
  files: Record<string, string>;
  folders: string[];
  version: number;
  isOwner: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MultiFileTemplate {
  id: string;
  title: string;
  description: string;
  files: Record<string, string>;
  folders: string[];
  entryFile: string;
}

export const MULTI_FILE_TEMPLATES: MultiFileTemplate[] = [
  {
    id: 'portfolio',
    title: '1. Personal Portfolio',
    description: 'Multi-file portfolio loading projects from data/projects.json',
    entryFile: 'index.html',
    folders: ['styles', 'scripts', 'data'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Portfolio</title>
  <link rel="stylesheet" href="./styles/main.css" />
</head>
<body>
  <header class="nav">
    <strong>Alex.dev</strong>
    <nav><a href="#projects">Projects</a></nav>
  </header>
  <section class="hero">
    <h1>Full-Stack Developer</h1>
    <p>Multi-file project powered by CodeOrbit.</p>
  </section>
  <section id="projects" class="grid"></section>
  <script src="./scripts/app.js"></script>
</body>
</html>`,
      'styles/main.css': `body { margin: 0; font-family: system-ui, sans-serif; background: #0b1120; color: #f8fafc; }
.nav { display: flex; justify-content: space-between; padding: 1rem 1.5rem; border-bottom: 1px solid #1e293b; }
.nav a { color: #818cf8; text-decoration: none; }
.hero { text-align: center; padding: 2rem 1rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; padding: 0 1.5rem 2rem; }
.card { background: #111827; border: 1px solid #1f2937; border-radius: 0.75rem; padding: 1rem; }`,
      'data/projects.json': JSON.stringify(
        [
          { name: 'CodeOrbit IDE', stack: 'Next.js + Monaco' },
          { name: 'SQLite Sandbox', stack: 'Node 22 SQLite' },
          { name: 'Weather UI', stack: 'HTML + CSS + JS' },
        ],
        null,
        2
      ),
      'scripts/app.js': `fetch("./data/projects.json")
  .then((r) => r.json())
  .then((items) => {
    const grid = document.getElementById("projects");
    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = "<h3>" + item.name + "</h3><p>" + item.stack + "</p>";
      grid.appendChild(card);
    });
    console.log("Loaded", items.length, "portfolio projects");
  });`,
    },
  },
  {
    id: 'calculator',
    title: '2. Calculator',
    description: 'Modular HTML, CSS, and JS arithmetic calculator',
    entryFile: 'index.html',
    folders: ['styles', 'scripts'],
    files: {
      'index.html': `<div class="calc">
  <input id="calc-display" type="text" value="0" readonly aria-label="Calculator display" />
  <div class="keys">
    <button data-val="7">7</button><button data-val="8">8</button><button data-val="9">9</button><button data-val="/">/</button>
    <button data-val="4">4</button><button data-val="5">5</button><button data-val="6">6</button><button data-val="*">*</button>
    <button data-val="1">1</button><button data-val="2">2</button><button data-val="3">3</button><button data-val="-">-</button>
    <button data-val="0">0</button><button id="calc-clear">C</button><button id="calc-eq">=</button><button data-val="+">+</button>
  </div>
</div>
<link rel="stylesheet" href="./styles/calc.css" />
<script src="./scripts/engine.js"></script>`,
      'styles/calc.css': `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #0f172a; }
.calc { background: #1e293b; padding: 1rem; border-radius: 0.75rem; width: 240px; }
#calc-display { width: 100%; box-sizing: border-box; padding: 0.6rem; font-size: 1.4rem; text-align: right; margin-bottom: 0.75rem; border: none; border-radius: 0.4rem; background: #0f172a; color: #f8fafc; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4rem; }
button { padding: 0.7rem; font-size: 1rem; border: none; border-radius: 0.4rem; background: #334155; color: #f8fafc; cursor: pointer; }
#calc-eq { background: #4f46e5; }`,
      'scripts/engine.js': `const display = document.getElementById("calc-display");
let expr = "";
document.querySelectorAll("button[data-val]").forEach((btn) => {
  btn.addEventListener("click", () => { expr += btn.dataset.val; display.value = expr; });
});
document.getElementById("calc-clear").addEventListener("click", () => { expr = ""; display.value = "0"; });
document.getElementById("calc-eq").addEventListener("click", () => {
  if (!/^[0-9+\\-*/.\\s]+$/.test(expr)) return;
  const result = Function("return (" + expr + ")")();
  display.value = String(result);
  expr = String(result);
  console.log("Result:", result);
});`,
    },
  },
  {
    id: 'todo',
    title: '3. To-Do Application',
    description: 'Separated UI, state helper, and styles',
    entryFile: 'index.html',
    folders: ['styles', 'scripts'],
    files: {
      'index.html': `<link rel="stylesheet" href="./styles/todo.css" />
<div class="todo-app">
  <h2>Tasks</h2>
  <div class="row">
    <input id="todo-input" type="text" placeholder="Add a task..." />
    <button id="add-btn">Add</button>
  </div>
  <ul id="todo-list"></ul>
</div>
<script src="./scripts/app.js"></script>`,
      'styles/todo.css': `body { margin: 0; padding: 2rem; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
.todo-app { max-width: 380px; margin: 0 auto; background: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
.row { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
input { flex: 1; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.4rem; }
button { padding: 0.5rem 0.9rem; border: none; border-radius: 0.4rem; background: #4f46e5; color: white; cursor: pointer; }
ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem; }
li { display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: #f1f5f9; border-radius: 0.4rem; }
li.done span { text-decoration: line-through; color: #64748b; }`,
      'scripts/app.js': `const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const addTask = (text) => {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;
  span.onclick = () => li.classList.toggle("done");
  const del = document.createElement("button");
  del.textContent = "Delete";
  del.style.background = "#e11d48";
  del.onclick = () => li.remove();
  li.append(span, del);
  list.appendChild(li);
  console.log("Added task:", text);
};
document.getElementById("add-btn").addEventListener("click", () => {
  const val = input.value.trim();
  if (!val) return;
  addTask(val);
  input.value = "";
});
addTask("Build multi-file project");`,
    },
  },
  {
    id: 'landing',
    title: '4. Responsive Landing Page',
    description: 'Multiple CSS files and responsive navigation script',
    entryFile: 'index.html',
    folders: ['styles', 'scripts'],
    files: {
      'index.html': `<link rel="stylesheet" href="./styles/reset.css" />
<link rel="stylesheet" href="./styles/layout.css" />
<section class="banner">
  <h1>Build Anywhere</h1>
  <p>Multiple CSS & JS files resolved cleanly in the browser sandbox.</p>
</section>
<section class="features">
  <div class="box">Multi-File Explorer</div>
  <div class="box">ZIP Import & Export</div>
  <div class="box">Shareable URLs</div>
</section>
<script src="./scripts/nav.js"></script>`,
      'styles/reset.css': `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; }`,
      'styles/layout.css': `.banner { padding: 2.5rem 1.5rem; text-align: center; background: linear-gradient(135deg, #4f46e5, #0ea5e9); }
.features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; padding: 1.5rem; }
.box { background: #1e293b; padding: 1.25rem; border-radius: 0.75rem; text-align: center; font-weight: 600; }
@media (max-width: 768px) { .features { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .features { grid-template-columns: 1fr; } }`,
      'scripts/nav.js': `console.log("Landing page ready at width:", window.innerWidth);`,
    },
  },
  {
    id: 'weather',
    title: '5. Weather UI (Mock Data)',
    description: 'Interactive city weather dashboard powered by data/weather.json',
    entryFile: 'index.html',
    folders: ['styles', 'data', 'scripts'],
    files: {
      'index.html': `<link rel="stylesheet" href="./styles/weather.css" />
<main class="weather-card">
  <h2>Weather Dashboard</h2>
  <select id="city-select" aria-label="Select city"></select>
  <div id="weather-view" class="view"></div>
</main>
<script src="./scripts/app.js"></script>`,
      'styles/weather.css': `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #0b1120; color: #f8fafc; }
.weather-card { width: 320px; background: #1e293b; padding: 1.5rem; border-radius: 1rem; border: 1px solid #334155; }
select { width: 100%; padding: 0.5rem; border-radius: 0.4rem; background: #0f172a; color: #f8fafc; border: 1px solid #475569; margin-bottom: 1rem; }
.temp { font-size: 2.5rem; font-weight: 700; color: #38bdf8; margin: 0.25rem 0; }`,
      'data/weather.json': JSON.stringify(
        [
          { city: 'San Francisco', tempC: 18, condition: 'Partly Cloudy', humidity: '68%' },
          { city: 'Tokyo', tempC: 24, condition: 'Sunny', humidity: '52%' },
          { city: 'London', tempC: 14, condition: 'Light Rain', humidity: '81%' },
        ],
        null,
        2
      ),
      'scripts/app.js': `fetch("./data/weather.json")
  .then((r) => r.json())
  .then((cities) => {
    const select = document.getElementById("city-select");
    const view = document.getElementById("weather-view");
    const render = (c) => {
      view.innerHTML = "<p class='temp'>" + c.tempC + "°C</p><p>" + c.condition + " · Humidity " + c.humidity + "</p>";
      console.log("Selected city:", c.city, c.tempC + "°C");
    };
    cities.forEach((c, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = c.city;
      select.appendChild(opt);
    });
    select.addEventListener("change", () => render(cities[Number(select.value)]));
    render(cities[0]);
  });`,
    },
  },
];
