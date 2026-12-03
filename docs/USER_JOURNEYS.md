# User Journeys (CodeOrbit)

## Workflow A: Run & Share Code (Free Compiler)
```mermaid
flowchart LR
  A["Homepage /"] --> B["Online Compiler /compiler/python"]
  B --> C["Write or Load Sample Code"]
  C --> D["Enter Stdin (Optional)"]
  D --> E["Click Run -> Isolated Worker"]
  E --> F["View Stdout / Stderr & Duration"]
  F --> G["Share Code -> /s/shortId"]
  F --> H["Toggle Theme / Download / Reset"]
```

## Workflow B: Learn via Tutorials & References (Free)
```mermaid
flowchart LR
  A["Homepage /"] --> B["Tutorials Hub /tutorials/python"]
  B --> C["Open Lesson /tutorials/python/for-loop"]
  C --> D["Read Concept & Syntax"]
  D --> E["Click Run Code -> Preloaded Compiler"]
  D --> F["Click Visualize -> Step Trace"]
  C --> G["Mark Helpful / Next Lesson"]
```

## Workflow C: Interactive Course & sensAI Learning (PRO)
```mermaid
flowchart LR
  A["Catalog /catalog"] --> B["Course Detail /courses/python-basics"]
  B --> C["Enroll (Free) -> Lesson 1 Preview"]
  C --> D{"PRO / Trial Active?"}
  D -- "No" --> E["Upgrade Prompt -> /pricing"]
  D -- "Yes" --> F["Split-Screen Lesson /learn/..."]
  F --> G["Write Code & Submit"]
  G --> H{"Tests Pass?"}
  H -- "Error" --> I["Click Fix Error -> sensAI Hint"]
  H -- "Pass" --> J["Save Progress & Next Lesson"]
```

## Workflow D: Code Visualizer Execution Trace
```mermaid
flowchart LR
  A["Compiler or /visualizer/python"] --> B["Enter Code or Pick Preset"]
  B --> C["Click Visualize -> Instrumented Trace"]
  C --> D["Step Timeline (Step X of Y)"]
  D --> E["Next / Prev / Run All / Pause"]
  E --> F["Inspect Call Stack & Variables"]
  E --> G{"Needs stdin?"}
  G -- "Yes" --> H["Inline Input Prompt -> Resume"]
```

## Workflow E: Coding Challenges & Gamification (PRO)
```mermaid
flowchart LR
  A["Challenges /challenges/python"] --> B["Filter Difficulty / Tags / Status"]
  B --> C["Open Challenge /challenges/python/slug"]
  C --> D["Run Sample Tests"]
  D --> E["Submit Solution -> Hidden Tests"]
  E --> F{"Accepted?"}
  F -- "Yes" --> G["Award XP (10-70) & Update Streak + Leaderboard"]
  F -- "No" --> H["Show Failed Case Summary & Hint"]
```

## Workflow F: Institutional Classroom Assignment
```mermaid
flowchart LR
  A["Instructor /institution/org/classrooms"] --> B["Create Assignment + Starter Code / ZIP"]
  B --> C["Share 1-Link Assignment"]
  C --> D["Student Clones into Playground"]
  D --> E["Student Runs & Submits"]
  E --> F["Instructor Views Analytics & Exports Report"]
```
