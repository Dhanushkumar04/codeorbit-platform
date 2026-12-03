export interface WebTemplate {
  id: string;
  title: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export const WEB_PLAYGROUND_TEMPLATES: WebTemplate[] = [
  {
    id: 'hello-world',
    title: '1. Hello World',
    description: 'Simple heading, paragraph, and console greeting',
    html: `<main class="card">
  <h1>Hello, CodeOrbit!</h1>
  <p>Edit the HTML, CSS, and JavaScript tabs to build live web pages.</p>
</main>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}
.card {
  padding: 2rem;
  border-radius: 1rem;
  background: #1e293b;
  border: 1px solid #334155;
  text-align: center;
  max-width: 420px;
}
h1 { color: #818cf8; margin-top: 0; }`,
    js: `console.log("Hello from CodeOrbit Web Playground!");`,
  },
  {
    id: 'interactive-counter',
    title: '2. Interactive Counter',
    description: 'Increment, decrement, and reset a live counter',
    html: `<div class="counter-box">
  <h2>Counter</h2>
  <p id="count-value">0</p>
  <div class="actions">
    <button id="dec-btn">-1</button>
    <button id="reset-btn">Reset</button>
    <button id="inc-btn">+1</button>
  </div>
</div>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}
.counter-box {
  background: white;
  padding: 2rem;
  border-radius: 1rem;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.08);
  text-align: center;
}
#count-value {
  font-size: 3rem;
  font-weight: 700;
  margin: 0.5rem 0 1.25rem;
  color: #4f46e5;
}
.actions { display: flex; gap: 0.5rem; justify-content: center; }
button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.5rem;
  background: #4f46e5;
  color: white;
  font-weight: 600;
  cursor: pointer;
}
button:hover { background: #4338ca; }`,
    js: `let count = 0;
const display = document.getElementById("count-value");
const update = (val) => {
  count = val;
  display.textContent = String(count);
  console.log("Counter updated:", count);
};
document.getElementById("inc-btn").addEventListener("click", () => update(count + 1));
document.getElementById("dec-btn").addEventListener("click", () => update(count - 1));
document.getElementById("reset-btn").addEventListener("click", () => update(0));`,
  },
  {
    id: 'personal-portfolio',
    title: '3. Personal Portfolio',
    description: 'Responsive portfolio with nav, bio, and project cards',
    html: `<header class="nav">
  <strong>Alex.dev</strong>
  <nav>
    <a href="#about">About</a>
    <a href="#projects">Projects</a>
  </nav>
</header>
<section id="about" class="hero">
  <h1>Full-Stack Developer</h1>
  <p>Building fast, accessible web apps with TypeScript and React.</p>
</section>
<section id="projects" class="grid">
  <article class="card"><h3>Orbit IDE</h3><p>Browser code runner.</p></article>
  <article class="card"><h3>QueryLab</h3><p>Interactive SQL sandbox.</p></article>
  <article class="card"><h3>PulseUI</h3><p>Design token system.</p></article>
</section>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0b1120; color: #e2e8f0; }
.nav { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-bottom: 1px solid #1e293b; }
.nav a { color: #94a3b8; text-decoration: none; margin-left: 1rem; font-size: 0.9rem; }
.hero { padding: 2.5rem 1.5rem; text-align: center; }
.hero h1 { color: #818cf8; margin-bottom: 0.5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; padding: 0 1.5rem 2rem; }
.card { background: #111827; border: 1px solid #1f2937; border-radius: 0.75rem; padding: 1rem; }`,
    js: `console.log("Portfolio rendered with", document.querySelectorAll(".card").length, "projects");`,
  },
  {
    id: 'login-form',
    title: '4. Login Form',
    description: 'Styled login form with client-side validation',
    html: `<form id="login-form" class="form-card" novalidate>
  <h2>Sign In</h2>
  <label>Email <input id="email" type="email" placeholder="you@example.com" required /></label>
  <label>Password <input id="password" type="password" placeholder="Min 6 chars" required /></label>
  <p id="form-msg" class="msg"></p>
  <button type="submit">Log In</button>
</form>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #f1f5f9; }
.form-card { background: white; padding: 1.75rem; border-radius: 0.75rem; width: 300px; box-shadow: 0 8px 20px rgba(0,0,0,0.08); display: flex; flex-direction: column; gap: 0.85rem; }
label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.85rem; font-weight: 600; color: #334155; }
input { padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.4rem; }
button { padding: 0.6rem; border: none; border-radius: 0.4rem; background: #4f46e5; color: white; font-weight: 600; cursor: pointer; }
.msg { margin: 0; font-size: 0.85rem; min-height: 1.2rem; }`,
    js: `const form = document.getElementById("login-form");
const msg = document.getElementById("form-msg");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("password").value;
  if (!email.includes("@")) {
    msg.textContent = "Please enter a valid email.";
    msg.style.color = "#dc2626";
    return;
  }
  if (pass.length < 6) {
    msg.textContent = "Password must be at least 6 characters.";
    msg.style.color = "#dc2626";
    return;
  }
  msg.textContent = "Validation passed!";
  msg.style.color = "#16a34a";
  console.log("Login validated for:", email);
});`,
  },
  {
    id: 'calculator',
    title: '5. Calculator',
    description: 'Functional arithmetic calculator',
    html: `<div class="calc">
  <input id="calc-display" type="text" value="0" readonly aria-label="Calculator display" />
  <div class="keys">
    <button data-val="7">7</button><button data-val="8">8</button><button data-val="9">9</button><button data-val="/">/</button>
    <button data-val="4">4</button><button data-val="5">5</button><button data-val="6">6</button><button data-val="*">*</button>
    <button data-val="1">1</button><button data-val="2">2</button><button data-val="3">3</button><button data-val="-">-</button>
    <button data-val="0">0</button><button id="calc-clear">C</button><button id="calc-eq">=</button><button data-val="+">+</button>
  </div>
</div>`,
    css: `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #0f172a; }
.calc { background: #1e293b; padding: 1rem; border-radius: 0.75rem; width: 240px; }
#calc-display { width: 100%; box-sizing: border-box; padding: 0.6rem; font-size: 1.4rem; text-align: right; margin-bottom: 0.75rem; border: none; border-radius: 0.4rem; background: #0f172a; color: #f8fafc; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.4rem; }
button { padding: 0.7rem; font-size: 1rem; border: none; border-radius: 0.4rem; background: #334155; color: #f8fafc; cursor: pointer; }
button:hover { background: #475569; }
#calc-eq { background: #4f46e5; }`,
    js: `const display = document.getElementById("calc-display");
let expr = "";
document.querySelectorAll("button[data-val]").forEach((btn) => {
  btn.addEventListener("click", () => {
    expr += btn.dataset.val;
    display.value = expr;
  });
});
document.getElementById("calc-clear").addEventListener("click", () => {
  expr = "";
  display.value = "0";
});
document.getElementById("calc-eq").addEventListener("click", () => {
  try {
    if (!/^[0-9+\\-*/.\\s]+$/.test(expr)) throw new Error("Invalid expression");
    const result = Function("return (" + expr + ")")();
    display.value = String(result);
    expr = String(result);
    console.log("Result:", result);
  } catch (err) {
    display.value = "Error";
    console.error(err.message);
  }
});`,
  },
  {
    id: 'todo-app',
    title: '6. To-Do Application',
    description: 'Add, complete, and delete tasks dynamically',
    html: `<div class="todo-app">
  <h2>Tasks</h2>
  <div class="row">
    <input id="todo-input" type="text" placeholder="Add a task..." />
    <button id="add-btn">Add</button>
  </div>
  <ul id="todo-list"></ul>
</div>`,
    css: `body { margin: 0; padding: 2rem; font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; }
.todo-app { max-width: 380px; margin: 0 auto; background: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
.row { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
input { flex: 1; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.4rem; }
button { padding: 0.5rem 0.9rem; border: none; border-radius: 0.4rem; background: #4f46e5; color: white; cursor: pointer; }
ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem; }
li { display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: #f1f5f9; border-radius: 0.4rem; }
li.done span { text-decoration: line-through; color: #64748b; }`,
    js: `const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const addTask = (text) => {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;
  span.style.cursor = "pointer";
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
addTask("Explore CodeOrbit Playground");`,
  },
  {
    id: 'responsive-landing',
    title: '7. Responsive Landing Page',
    description: 'Media-query responsive layout for mobile, tablet, and desktop',
    html: `<section class="banner">
  <h1>Build Anywhere</h1>
  <p>Resize the preview between Desktop, Tablet, and Mobile to see the layout adapt.</p>
</section>
<section class="features">
  <div class="box">Fast Preview</div>
  <div class="box">Isolated Sandbox</div>
  <div class="box">Console Bridge</div>
</section>`,
    css: `body { margin: 0; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; }
.banner { padding: 2.5rem 1.5rem; text-align: center; background: linear-gradient(135deg, #4f46e5, #0ea5e9); }
.features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; padding: 1.5rem; }
.box { background: #1e293b; padding: 1.25rem; border-radius: 0.75rem; text-align: center; font-weight: 600; }
@media (max-width: 768px) {
  .features { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 480px) {
  .features { grid-template-columns: 1fr; }
}`,
    js: `console.log("Viewport width:", window.innerWidth);`,
  },
  {
    id: 'dom-manipulation',
    title: '8. JS DOM Manipulation',
    description: 'Dynamically create and style DOM elements',
    html: `<div class="wrap">
  <h2>Dynamic Palette</h2>
  <button id="add-chip">Add Color Chip</button>
  <div id="chips" class="chips"></div>
</div>`,
    css: `body { margin: 0; padding: 2rem; font-family: system-ui, sans-serif; background: #111827; color: #f9fafb; }
button { padding: 0.5rem 1rem; border: none; border-radius: 0.5rem; background: #10b981; color: #052e16; font-weight: 700; cursor: pointer; }
.chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
.chip { padding: 0.4rem 0.8rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600; color: #0f172a; }`,
    js: `const colors = ["#818cf8", "#34d399", "#fbbf24", "#f472b6", "#38bdf8"];
let idx = 0;
document.getElementById("add-chip").addEventListener("click", () => {
  const chip = document.createElement("span");
  const color = colors[idx % colors.length];
  idx++;
  chip.className = "chip";
  chip.style.background = color;
  chip.textContent = "Chip #" + idx + " (" + color + ")";
  document.getElementById("chips").appendChild(chip);
  console.log("Created chip", idx);
});`,
  },
];
