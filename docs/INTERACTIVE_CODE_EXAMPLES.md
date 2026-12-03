# Interactive Code Examples & Visualizer Integration

- **`InteractiveLessonExample.tsx`:** Renders an editable code block with **Run**, **Reset**, and **Compiler** (`/compiler/[language]`) actions.
- **Execution:** Calls the existing `executeCodeRequest()` (`POST /api/execute` → Judge0 CE) using the lesson's `language`. Non-executable examples (such as JavaScript DOM Basics, which requires a browser DOM) are explicitly labeled `"Illustrative Only (Browser DOM)"` and never fake execution output.
- **Visualizer Handoff:** For `python` and `javascript` executable examples, clicking **Visualize Execution** stores `{ language, code }` in `sessionStorage` (`codeorbit_visualizer_handoff`) and navigates to `/visualizer`, where `VisualizerWorkspace` preloads the snippet.
