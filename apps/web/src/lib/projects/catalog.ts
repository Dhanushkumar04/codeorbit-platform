import {
  GuidedProject,
  GuidedProjectCatalogItem,
  ProjectCategory,
  ProjectDifficulty,
  ProjectMilestone,
} from '@codeorbit/shared';
import { EntitlementContext, evaluateCourseAccess } from '@/lib/pro/entitlements';

interface ProjectSeed {
  id: string;
  slug: string;
  title: string;
  description: string;
  overview: string;
  category: ProjectCategory;
  difficulty: ProjectDifficulty;
  language: string;
  technologies: string[];
  estimatedHours: number;
  prerequisites: string[];
  learningOutcomes: string[];
  instructions: string[];
  completionCriteria: string[];
  bonusChallenges: string[];
  accessLevel: 'FREE' | 'PRO';
  starterFiles: Record<string, string>;
  starterFolders?: string[];
  requiredSubmissionFiles: string[];
  milestones: Array<{
    title: string;
    description: string;
    instructions: string;
    criteria: string[];
    minutes: number;
    verificationType: 'WORKSPACE_CHECK' | 'SELF_REPORTED';
    requiredFiles?: string[];
    requiredSnippets?: Record<string, string[]>;
  }>;
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
  relatedPracticeSlug?: string;
}

function buildMilestones(
  projectId: string,
  seeds: ProjectSeed['milestones']
): ProjectMilestone[] {
  return seeds.map((m, idx) => ({
    id: `${projectId}-m${idx + 1}`,
    projectId,
    title: m.title,
    description: m.description,
    instructions: m.instructions,
    acceptanceCriteria: m.criteria,
    estimatedMinutes: m.minutes,
    order: idx + 1,
    verificationType: m.verificationType,
    requiredFiles: m.requiredFiles,
    requiredSnippets: m.requiredSnippets,
  }));
}

function makeProject(seed: ProjectSeed): GuidedProject {
  return {
    id: seed.id,
    slug: seed.slug,
    title: seed.title,
    description: seed.description,
    overview: seed.overview,
    category: seed.category,
    difficulty: seed.difficulty,
    language: seed.language,
    technologies: seed.technologies,
    estimatedHours: seed.estimatedHours,
    prerequisites: seed.prerequisites,
    learningOutcomes: seed.learningOutcomes,
    instructions: seed.instructions,
    completionCriteria: seed.completionCriteria,
    bonusChallenges: seed.bonusChallenges,
    accessLevel: seed.accessLevel,
    published: true,
    starterFiles: seed.starterFiles,
    starterFolders: seed.starterFolders ?? [],
    requiredSubmissionFiles: seed.requiredSubmissionFiles,
    milestones: buildMilestones(seed.id, seed.milestones),
    relatedTutorialHref: seed.relatedTutorialHref,
    relatedReferenceHref: seed.relatedReferenceHref,
    relatedPracticeSlug: seed.relatedPracticeSlug,
  };
}

const WEB_STARTER = (title: string, heading: string) => ({
  'index.html': `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n  <main id="app">\n    <h1>${heading}</h1>\n    <p>Start building your project here.</p>\n  </main>\n  <script src="app.js"></script>\n</body>\n</html>\n`,
  'styles.css': `body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 2rem;\n  background: #0f172a;\n  color: #f8fafc;\n}\n`,
  'app.js': `// ${title} logic\nconsole.log("${title} loaded");\n`,
  'README.md': `# ${title}\n\nFollow the guided milestones in CodeOrbit to complete this project.\n`,
});

const PY_STARTER = (title: string, mainCode: string) => ({
  'main.py': `# ${title}\n${mainCode}\n`,
  'README.md': `# ${title}\n\nCodeOrbit guided project.\n`,
});

const JS_STARTER = (title: string, mainCode: string) => ({
  'app.js': `// ${title}\n${mainCode}\n`,
  'index.html': `<!DOCTYPE html><html><body><div id="app"><h1>${title}</h1></div><script src="app.js"></script></body></html>\n`,
  'styles.css': `body { font-family: system-ui, sans-serif; padding: 1.5rem; }\n`,
});

export const GUIDED_PROJECTS: GuidedProject[] = [
  // =========================================================================
  // BEGINNER (5)
  // =========================================================================
  makeProject({
    id: 'proj-01',
    slug: 'personal-portfolio-website',
    title: 'Personal Portfolio Website',
    description:
      'Build a responsive multi-section portfolio page using semantic HTML5, CSS Flexbox/Grid, and interactive navigation.',
    overview:
      'Design and implement a clean developer portfolio showcasing an introduction, skills matrix, project cards, and a contact section with mobile-friendly styling.',
    category: 'Web Development',
    difficulty: 'Beginner',
    language: 'HTML/CSS',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 3,
    prerequisites: ['Basic HTML tags', 'Basic CSS selectors'],
    learningOutcomes: [
      'Structure pages with semantic landmarks (<header>, <main>, <section>, <footer>)',
      'Create responsive card grids using CSS Grid',
      'Add interactive DOM navigation or theme toggling',
    ],
    instructions: [
      'Add semantic <header>, <main>, and <footer> sections in index.html.',
      'Style the layout with responsive CSS rules in styles.css.',
      'Add an interactive filter or greeting script in app.js.',
    ],
    completionCriteria: [
      'index.html includes <header> and <main> landmarks',
      'styles.css defines layout styling',
      'All 4 milestones completed and submitted',
    ],
    bonusChallenges: ['Add a dark/light theme toggle', 'Include smooth scroll anchors'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Personal Portfolio', 'My Developer Portfolio'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Semantic Page Structure',
        description: 'Add <header>, <main>, and <section> landmarks to index.html.',
        instructions: 'Update index.html to include a <header> navigation bar and at least one <section> inside <main>.',
        criteria: ['index.html contains <header>', 'index.html contains <section>'],
        minutes: 35,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main', '<section'] },
      },
      {
        title: 'Responsive Grid Styling',
        description: 'Style your project cards and header in styles.css.',
        instructions: 'Define CSS rules for card spacing and responsive layout in styles.css.',
        criteria: ['styles.css is non-empty and styles body/layout'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['styles.css'],
      },
      {
        title: 'Interactive Script',
        description: 'Add interactive DOM behavior in app.js.',
        instructions: 'Enhance app.js with an event listener or dynamic status update.',
        criteria: ['app.js exists and contains script logic'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Final Review & Polish',
        description: 'Verify responsive layout and submit your portfolio.',
        instructions: 'Review the live preview and submit your completed workspace.',
        criteria: ['Preview renders cleanly without console errors'],
        minutes: 30,
        verificationType: 'SELF_REPORTED',
      },
    ],
    relatedTutorialHref: '/learn/javascript',
  }),
  makeProject({
    id: 'proj-02',
    slug: 'calculator-application',
    title: 'Calculator Application',
    description:
      'Create an interactive web calculator supporting arithmetic operations, clear/reset, and keyboard-friendly buttons.',
    overview:
      'Build a functional calculator interface with clean state management for current operand, operator selection, and division-by-zero protection.',
    category: 'JavaScript Development',
    difficulty: 'Beginner',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 3,
    prerequisites: ['JavaScript functions and events'],
    learningOutcomes: [
      'Handle button click events cleanly',
      'Manage calculator state without eval()',
      'Guard against division by zero',
    ],
    instructions: [
      'Build the calculator keypad and display in index.html.',
      'Style the button grid in styles.css.',
      'Implement arithmetic evaluation in app.js without eval().',
    ],
    completionCriteria: [
      'index.html, styles.css, and app.js present',
      'All milestones completed and submitted',
    ],
    bonusChallenges: ['Add keyboard number/operator shortcuts', 'Keep a calculation history list'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Calculator App', 'CodeOrbit Calculator'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Calculator Markup',
        description: 'Create the display screen and digit/operator buttons.',
        instructions: 'Add a display element and buttons inside index.html.',
        criteria: ['index.html contains <button'],
        minutes: 30,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Grid Layout Styling',
        description: 'Arrange buttons in a clean 4-column grid.',
        instructions: 'Style the calculator container and buttons in styles.css.',
        criteria: ['styles.css exists'],
        minutes: 35,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['styles.css'],
      },
      {
        title: 'Arithmetic Operations',
        description: 'Implement add, subtract, multiply, divide, and clear.',
        instructions: 'Write clean functions in app.js for each operation.',
        criteria: ['Division by zero handled gracefully'],
        minutes: 50,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Edge-Case Verification',
        description: 'Test decimal inputs and chained operations.',
        instructions: 'Verify behavior on chained operations and submit.',
        criteria: ['All operations produce accurate results'],
        minutes: 30,
        verificationType: 'SELF_REPORTED',
      },
    ],
    relatedTutorialHref: '/learn/javascript',
    relatedPracticeSlug: 'sum-of-two-integers',
  }),
  makeProject({
    id: 'proj-03',
    slug: 'todo-list-application',
    title: 'To-Do List Application',
    description:
      'Build a task manager supporting adding, toggling completion, filtering, and deleting tasks in the browser.',
    overview:
      'Practice array state updates and DOM rendering by building a responsive To-Do list with status filters.',
    category: 'Web Development',
    difficulty: 'Beginner',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 3,
    prerequisites: ['DOM manipulation basics', 'Arrays'],
    learningOutcomes: [
      'Render dynamic lists from an array of task objects',
      'Toggle and delete items immutably',
      'Filter tasks by All / Active / Completed',
    ],
    instructions: [
      'Create an input form and task list container in index.html.',
      'Manage tasks state in app.js and re-render on updates.',
      'Add filter controls for Active and Completed tasks.',
    ],
    completionCriteria: ['All 4 milestones complete', 'Required files present'],
    bonusChallenges: ['Persist tasks in localStorage', 'Add inline task editing'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('To-Do List App', 'Task Checklist'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Task Input & List UI',
        description: 'Add form input and list container.',
        instructions: 'Define the task input and <ul> container in index.html.',
        criteria: ['index.html has main container'],
        minutes: 30,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Add & Render Tasks',
        description: 'Append new tasks and render them.',
        instructions: 'Implement addTask() and render() in app.js.',
        criteria: ['New tasks appear immediately'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Complete & Delete Actions',
        description: 'Toggle task completion and remove tasks.',
        instructions: 'Add toggle and delete handlers.',
        criteria: ['Tasks can be checked off and deleted'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Status Filtering',
        description: 'Filter tasks by All, Active, and Completed.',
        instructions: 'Add filter buttons and submit.',
        criteria: ['Filter updates displayed list'],
        minutes: 30,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-04',
    slug: 'number-guessing-game',
    title: 'Number Guessing Game',
    description:
      'Build an interactive Python number guessing game with attempt tracking, range validation, and replay support.',
    overview:
      'Practice loops, conditionals, random number generation, and input validation in Python.',
    category: 'Python Development',
    difficulty: 'Beginner',
    language: 'Python',
    technologies: ['Python'],
    estimatedHours: 2,
    prerequisites: ['Python Fundamentals Module 1–2'],
    learningOutcomes: [
      'Use random.randint() to generate target values',
      'Validate numeric input with try/except',
      'Track attempt counts and high/low hints',
    ],
    instructions: [
      'Implement target generation and guess comparison in main.py.',
      'Validate user input against non-numeric entries.',
      'Display attempt count on win.',
    ],
    completionCriteria: ['main.py present and implements game loop', 'Milestones complete'],
    bonusChallenges: ['Add difficulty levels (1–50, 1–100, 1–500)'],
    accessLevel: 'FREE',
    starterFiles: PY_STARTER(
      'Number Guessing Game',
      'import random\n\ndef play_round(secret, guesses):\n    for idx, guess in enumerate(guesses, start=1):\n        if guess == secret:\n            return f"Won in {idx} attempts"\n    return "Out of guesses"\n\nprint(play_round(42, [20, 50, 42]))'
    ),
    requiredSubmissionFiles: ['main.py'],
    milestones: [
      {
        title: 'Core Guessing Function',
        description: 'Implement secret number comparison logic.',
        instructions: 'Define play_round or check_guess in main.py.',
        criteria: ['main.py contains def '],
        minutes: 25,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['main.py'],
        requiredSnippets: { 'main.py': ['def '] },
      },
      {
        title: 'Attempt Counter & Hints',
        description: 'Return "Too high" / "Too low" hints and attempt count.',
        instructions: 'Add high/low feedback.',
        criteria: ['Hints accurately guide the player'],
        minutes: 30,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Input Validation',
        description: 'Guard against invalid or out-of-range guesses.',
        instructions: 'Handle non-numeric input safely.',
        criteria: ['No unhandled ValueError'],
        minutes: 25,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Replay Summary',
        description: 'Summarize best score across rounds and submit.',
        instructions: 'Review and submit your solution.',
        criteria: ['Clean output summary'],
        minutes: 20,
        verificationType: 'SELF_REPORTED',
      },
    ],
    relatedTutorialHref: '/learn/python',
  }),
  makeProject({
    id: 'proj-05',
    slug: 'student-grade-calculator',
    title: 'Student Grade Calculator',
    description:
      'Create a Python grade-book calculator computing weighted averages, letter grades, and class summary statistics.',
    overview:
      'Use Python dictionaries, lists, and functions to process student scores and output formatted grade reports.',
    category: 'Python Development',
    difficulty: 'Beginner',
    language: 'Python',
    technologies: ['Python'],
    estimatedHours: 2.5,
    prerequisites: ['Python lists, dictionaries, and functions'],
    learningOutcomes: [
      'Compute weighted averages cleanly',
      'Map numeric scores to letter grades',
      'Format tabular summary output',
    ],
    instructions: [
      'Represent student records as dictionaries in main.py.',
      'Implement calculate_average() and assign_grade().',
      'Print class highest, lowest, and average scores.',
    ],
    completionCriteria: ['main.py implements grade calculation functions', 'All milestones completed'],
    bonusChallenges: ['Export summary as CSV text'],
    accessLevel: 'FREE',
    starterFiles: PY_STARTER(
      'Student Grade Calculator',
      'def assign_grade(score):\n    if score >= 90:\n        return "A"\n    elif score >= 80:\n        return "B"\n    elif score >= 70:\n        return "C"\n    return "Review"\n\nprint(assign_grade(86))'
    ),
    requiredSubmissionFiles: ['main.py'],
    milestones: [
      {
        title: 'Data Model & Grade Mapper',
        description: 'Define student records and assign_grade().',
        instructions: 'Ensure main.py defines assign_grade.',
        criteria: ['main.py defines assign_grade'],
        minutes: 30,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['main.py'],
        requiredSnippets: { 'main.py': ['def assign_grade'] },
      },
      {
        title: 'Weighted Average Calculation',
        description: 'Compute average across assignments and exams.',
        instructions: 'Add weighted average helper.',
        criteria: ['Handles empty score lists safely'],
        minutes: 35,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Class Statistics',
        description: 'Compute min, max, and class mean.',
        instructions: 'Print class-wide summary.',
        criteria: ['Summary prints accurately'],
        minutes: 30,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Report Formatting & Submit',
        description: 'Format output cleanly and submit.',
        instructions: 'Verify output and submit.',
        criteria: ['Clean formatted report'],
        minutes: 25,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),

  // =========================================================================
  // INTERMEDIATE (5)
  // =========================================================================
  makeProject({
    id: 'proj-06',
    slug: 'weather-dashboard',
    title: 'Weather Dashboard',
    description:
      'Build an interactive weather dashboard with city search, multi-day forecast cards, and temperature unit switching.',
    overview:
      'Construct a responsive dashboard layout with structured forecast data, search filtering, and Celsius/Fahrenheit conversion.',
    category: 'Web Development',
    difficulty: 'Intermediate',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 5,
    prerequisites: ['JavaScript arrays, objects, and DOM updates'],
    learningOutcomes: [
      'Render multi-day forecast cards dynamically',
      'Convert temperatures cleanly between °C and °F',
      'Handle empty search states gracefully',
    ],
    instructions: [
      'Design city search and forecast card grid in index.html & styles.css.',
      'Implement unit toggle and city lookup in app.js.',
    ],
    completionCriteria: ['All 4 milestones complete', 'Required files present'],
    bonusChallenges: ['Save recent city searches in localStorage'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Weather Dashboard', 'Weather Forecast Dashboard'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Dashboard Layout',
        description: 'Create search bar, current weather panel, and forecast grid.',
        instructions: 'Add semantic <main> and forecast container in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'City Dataset & Search',
        description: 'Implement case-insensitive city lookup in app.js.',
        instructions: 'Add search logic and empty-state handling.',
        criteria: ['Search matches partial city names'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Unit Conversion (°C / °F)',
        description: 'Toggle displayed temperatures between Celsius and Fahrenheit.',
        instructions: 'Add unit toggle button.',
        criteria: ['All cards update on unit toggle'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Responsive Polish & Submit',
        description: 'Verify mobile card stacking and submit.',
        instructions: 'Inspect preview and submit.',
        criteria: ['No horizontal overflow'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-07',
    slug: 'expense-tracker',
    title: 'Expense Tracker',
    description:
      'Create a personal expense tracker with category totals, income vs expense balance, and entry filtering.',
    overview:
      'Practice reducing arrays into category summaries and validating numeric form inputs.',
    category: 'JavaScript Development',
    difficulty: 'Intermediate',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 5,
    prerequisites: ['Array reduce/filter', 'DOM forms'],
    learningOutcomes: [
      'Aggregate transactions by category with reduce()',
      'Validate positive amounts and required descriptions',
      'Display running balance and totals',
    ],
    instructions: [
      'Build transaction form and summary cards in index.html.',
      'Compute totals and category breakdowns in app.js.',
    ],
    completionCriteria: ['All milestones complete', 'Valid file structure'],
    bonusChallenges: ['Export transactions as JSON'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Expense Tracker', 'Personal Expense Tracker'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Transaction Form & Summary Cards',
        description: 'Add balance, income, and expense cards.',
        instructions: 'Set up layout in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Add & Delete Transactions',
        description: 'Validate and store transactions in state.',
        instructions: 'Implement addTransaction() in app.js.',
        criteria: ['Invalid/negative amounts rejected'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Category Aggregation',
        description: 'Compute spend per category.',
        instructions: 'Display category breakdown.',
        criteria: ['Totals match transaction list'],
        minutes: 50,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Category Filter & Submit',
        description: 'Filter list by category and submit.',
        instructions: 'Add filter dropdown and submit.',
        criteria: ['Filter updates view cleanly'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-08',
    slug: 'library-management-system',
    title: 'Library Management System',
    description:
      'Design a Python OOP library catalog supporting book borrowing, returns, due tracking, and member search.',
    overview:
      'Apply object-oriented modeling with Book, Member, and Library classes in Python.',
    category: 'Python Development',
    difficulty: 'Intermediate',
    language: 'Python',
    technologies: ['Python', 'OOP'],
    estimatedHours: 6,
    prerequisites: ['Python classes and dictionaries'],
    learningOutcomes: [
      'Model domain entities with clean methods and invariants',
      'Prevent borrowing unavailable copies',
      'Implement search by title or author',
    ],
    instructions: [
      'Define Book and Library classes in main.py.',
      'Implement borrow_book(), return_book(), and search().',
    ],
    completionCriteria: ['main.py defines class Library', 'All milestones complete'],
    bonusChallenges: ['Add overdue fee calculation'],
    accessLevel: 'PRO',
    starterFiles: PY_STARTER(
      'Library Management System',
      'class Book:\n    def __init__(self, isbn, title, copies=1):\n        self.isbn = isbn\n        self.title = title\n        self.copies = copies\n\nclass Library:\n    def __init__(self):\n        self.books = {}\n'
    ),
    requiredSubmissionFiles: ['main.py'],
    milestones: [
      {
        title: 'Domain Classes',
        description: 'Define Book and Library classes.',
        instructions: 'Implement Book and Library in main.py.',
        criteria: ['main.py defines class Library'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['main.py'],
        requiredSnippets: { 'main.py': ['class Library'] },
      },
      {
        title: 'Borrow & Return Invariants',
        description: 'Track available copies and prevent negative stock.',
        instructions: 'Implement borrow_book and return_book.',
        criteria: ['Borrowing decrements copies safely'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Catalog Search',
        description: 'Support case-insensitive search by title.',
        instructions: 'Add search_books(query).',
        criteria: ['Returns matching Book objects'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Verification & Submit',
        description: 'Test borrow/return scenarios and submit.',
        instructions: 'Verify edge cases and submit.',
        criteria: ['All scenarios pass'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-09',
    slug: 'employee-management-system',
    title: 'Employee Management System',
    description:
      'Build a structured directory and payroll summary application with department filtering and salary statistics.',
    overview:
      'Combine JavaScript/TypeScript data modeling with search, department grouping, and payroll aggregation.',
    category: 'Java Development',
    difficulty: 'Intermediate',
    language: 'JavaScript',
    technologies: ['JavaScript', 'HTML5', 'CSS3'],
    estimatedHours: 5,
    prerequisites: ['Objects, arrays, and DOM tables'],
    learningOutcomes: [
      'Render sortable employee tables',
      'Filter by department and role',
      'Compute department payroll totals',
    ],
    instructions: [
      'Create the employee table and department filter in index.html.',
      'Implement add, remove, and payroll summary in app.js.',
    ],
    completionCriteria: ['Required files present', 'All milestones complete'],
    bonusChallenges: ['Add CSV export'],
    accessLevel: 'FREE',
    starterFiles: JS_STARTER(
      'Employee Management System',
      'const employees = [{ id: 1, name: "Asha", dept: "Engineering", salary: 95000 }];\nconsole.log("Loaded employees:", employees.length);'
    ),
    requiredSubmissionFiles: ['app.js', 'index.html', 'styles.css'],
    milestones: [
      {
        title: 'Employee Table UI',
        description: 'Build directory table and filter controls.',
        instructions: 'Set up table markup in index.html.',
        criteria: ['index.html present'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
      },
      {
        title: 'CRUD Operations',
        description: 'Add and remove employee records.',
        instructions: 'Implement add/delete in app.js.',
        criteria: ['Records update cleanly'],
        minutes: 55,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Department Payroll Summary',
        description: 'Group salaries by department.',
        instructions: 'Compute totals per department.',
        criteria: ['Payroll totals match records'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Review & Submit',
        description: 'Verify responsive table and submit.',
        instructions: 'Check mobile layout and submit.',
        criteria: ['Ready for review'],
        minutes: 35,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-10',
    slug: 'ecommerce-product-catalog',
    title: 'E-commerce Product Catalog',
    description:
      'Implement a searchable product catalog with category filters, price sorting, and a live shopping cart drawer.',
    overview:
      'Build a multi-feature storefront UI practicing state synchronization between product filters and cart totals.',
    category: 'Web Development',
    difficulty: 'Intermediate',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 6,
    prerequisites: ['JavaScript array pipelines', 'CSS Grid'],
    learningOutcomes: [
      'Combine search, category, and price-range filters',
      'Manage cart item quantities and subtotal calculation',
      'Prevent negative quantities',
    ],
    instructions: [
      'Create product grid and cart panel in index.html.',
      'Implement filtering, sorting, and cart state in app.js.',
    ],
    completionCriteria: ['All milestones completed', 'Required files present'],
    bonusChallenges: ['Add promo code discount calculation'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Product Catalog', 'CodeOrbit Storefront'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Product Grid & Filter Bar',
        description: 'Display product cards and filter inputs.',
        instructions: 'Add catalog markup in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 45,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Search & Price Sorting',
        description: 'Filter by category and sort by price.',
        instructions: 'Implement filterProducts() in app.js.',
        criteria: ['Sorting and filtering combine properly'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Shopping Cart State',
        description: 'Add, increment, decrement, and remove cart items.',
        instructions: 'Implement cart state and subtotal.',
        criteria: ['Subtotal updates accurately'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Final Polish & Submit',
        description: 'Verify empty cart state and submit.',
        instructions: 'Review preview and submit.',
        criteria: ['Clean UX'],
        minutes: 40,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),

  // =========================================================================
  // ADVANCED (5)
  // =========================================================================
  makeProject({
    id: 'proj-11',
    slug: 'full-stack-task-management-app',
    title: 'Full Stack Task Management Application',
    description:
      'Architect a Kanban-style task board with priority queues, status columns, search, and JSON state import/export.',
    overview:
      'Design a structured multi-column task management workspace with clean state transitions and validation.',
    category: 'Full Stack Development',
    difficulty: 'Advanced',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'JSON'],
    estimatedHours: 8,
    prerequisites: ['JavaScript state management', 'Modular JS'],
    learningOutcomes: [
      'Model Kanban columns and task state transitions',
      'Implement priority sorting and multi-filter search',
      'Validate JSON import/export payloads',
    ],
    instructions: [
      'Create Backlog, In Progress, and Done columns in index.html.',
      'Implement task creation, status transitions, and JSON export in app.js.',
    ],
    completionCriteria: ['All 4 milestones complete', 'Submission verified'],
    bonusChallenges: ['Add drag-and-drop column movement'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Task Board', 'Kanban Task Manager'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Kanban Board Architecture',
        description: 'Build 3-column board layout.',
        instructions: 'Add board columns in index.html & styles.css.',
        criteria: ['index.html contains <main'],
        minutes: 60,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Task Transitions & Priorities',
        description: 'Move tasks across columns and sort by priority.',
        instructions: 'Implement moveTask() in app.js.',
        criteria: ['Tasks transition cleanly'],
        minutes: 90,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'JSON Import & Export',
        description: 'Serialize and validate board state.',
        instructions: 'Add exportBoard() and importBoard().',
        criteria: ['Invalid JSON rejected safely'],
        minutes: 75,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'End-to-End Verification',
        description: 'Test full workflow and submit.',
        instructions: 'Verify all columns and submit.',
        criteria: ['Workflow verified'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-12',
    slug: 'data-analysis-dashboard',
    title: 'Data Analysis Dashboard',
    description:
      'Build an interactive analytical dashboard summarizing sales cohorts, KPI metrics, and SVG bar/trend charts.',
    overview:
      'Transform raw tabular records into grouped KPIs and visual SVG charts directly in the browser.',
    category: 'Data Analysis',
    difficulty: 'Advanced',
    language: 'JavaScript',
    technologies: ['JavaScript', 'SVG', 'HTML5', 'CSS3'],
    estimatedHours: 7,
    prerequisites: ['Data aggregation', 'SQL/Python data concepts'],
    learningOutcomes: [
      'Aggregate raw records into time-series and category KPIs',
      'Render responsive SVG bar charts without external chart libraries',
      'Filter metrics by date range or segment',
    ],
    instructions: [
      'Define KPI cards and chart containers in index.html.',
      'Compute aggregations and render SVG bars in app.js.',
    ],
    completionCriteria: ['All milestones complete', 'Required files present'],
    bonusChallenges: ['Add CSV file paste/import'],
    accessLevel: 'PRO',
    starterFiles: WEB_STARTER('Data Analysis Dashboard', 'Analytics Overview'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'KPI Grid & Chart Container',
        description: 'Set up dashboard shell.',
        instructions: 'Add KPI cards in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 60,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Aggregation Engine',
        description: 'Compute totals, averages, and growth deltas.',
        instructions: 'Write pure aggregation helpers in app.js.',
        criteria: ['Handles empty datasets safely'],
        minutes: 75,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'SVG Chart Rendering',
        description: 'Render scaled SVG bars with labels.',
        instructions: 'Generate SVG elements dynamically.',
        criteria: ['Bars scale proportionally'],
        minutes: 75,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Segment Filtering & Submit',
        description: 'Filter dashboard by segment and submit.',
        instructions: 'Connect filter controls and submit.',
        criteria: ['KPIs and chart update together'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-13',
    slug: 'inventory-management-system',
    title: 'Inventory Management System',
    description:
      'Implement a warehouse inventory system with SKU tracking, low-stock alerts, restock workflows, and audit logs.',
    overview:
      'Apply strict state invariants and audit logging to track stock movements accurately.',
    category: 'Database Applications',
    difficulty: 'Advanced',
    language: 'Python',
    technologies: ['Python', 'Data Modeling'],
    estimatedHours: 7,
    prerequisites: ['Python OOP and exceptions'],
    learningOutcomes: [
      'Enforce non-negative stock invariants',
      'Maintain an immutable stock-movement ledger',
      'Generate low-stock reorder reports',
    ],
    instructions: [
      'Implement InventoryItem and Warehouse classes in main.py.',
      'Record every stock adjustment in a movement log.',
    ],
    completionCriteria: ['main.py implements Warehouse class', 'All milestones complete'],
    bonusChallenges: ['Add reorder threshold alerts'],
    accessLevel: 'PRO',
    starterFiles: PY_STARTER(
      'Inventory Management System',
      'class Warehouse:\n    def __init__(self):\n        self.items = {}\n        self.ledger = []\n'
    ),
    requiredSubmissionFiles: ['main.py'],
    milestones: [
      {
        title: 'SKU & Warehouse Model',
        description: 'Define Warehouse and stock ledger.',
        instructions: 'Create Warehouse in main.py.',
        criteria: ['main.py defines class Warehouse'],
        minutes: 60,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['main.py'],
        requiredSnippets: { 'main.py': ['class Warehouse'] },
      },
      {
        title: 'Stock Adjustments & Validation',
        description: 'Prevent negative inventory and log movements.',
        instructions: 'Raise ValueError on invalid deductions.',
        criteria: ['Negative stock prevented'],
        minutes: 75,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Low-Stock Report',
        description: 'Identify SKUs below reorder threshold.',
        instructions: 'Implement low_stock_report().',
        criteria: ['Returns sorted low-stock items'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Audit Trail & Submit',
        description: 'Verify ledger integrity and submit.',
        instructions: 'Review and submit.',
        criteria: ['Ledger matches final stock'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-14',
    slug: 'online-quiz-application',
    title: 'Online Quiz Application',
    description:
      'Build an interactive quiz runner with question navigation, countdown timer, score calculation, and answer review.',
    overview:
      'Implement a complete browser quiz engine with state transitions between intro, active quiz, and detailed review.',
    category: 'Web Development',
    difficulty: 'Advanced',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 7,
    prerequisites: ['JavaScript timers and DOM state'],
    learningOutcomes: [
      'Manage multi-screen quiz state cleanly',
      'Implement a countdown timer with cleanup',
      'Render question-by-question answer review',
    ],
    instructions: [
      'Build quiz screens in index.html & styles.css.',
      'Implement timer, answer tracking, and scoring in app.js.',
    ],
    completionCriteria: ['All milestones complete', 'Required files present'],
    bonusChallenges: ['Add question shuffling'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Online Quiz App', 'Interactive Quiz Engine'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Quiz Screens & Markup',
        description: 'Create start, question, and result views.',
        instructions: 'Add view containers in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 50,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Question Navigation & Answers',
        description: 'Track selected options across questions.',
        instructions: 'Store answers by question ID in app.js.',
        criteria: ['Previous/Next preserves selections'],
        minutes: 75,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Timer & Auto-Submit',
        description: 'Add countdown timer that submits on 0.',
        instructions: 'Use setInterval with proper clearInterval.',
        criteria: ['Timer stops cleanly on submit'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Score & Review Screen',
        description: 'Show percentage and explanations, then submit.',
        instructions: 'Render detailed review and submit.',
        criteria: ['Accurate score calculation'],
        minutes: 50,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
  makeProject({
    id: 'proj-15',
    slug: 'blogging-platform',
    title: 'Blogging Platform',
    description:
      'Create a structured publishing platform with article composer, tag filtering, draft/published states, and reading-time estimates.',
    overview:
      'Build a clean editorial web application supporting creating, editing, tagging, and searching articles.',
    category: 'Full Stack Development',
    difficulty: 'Advanced',
    language: 'JavaScript',
    technologies: ['HTML5', 'CSS3', 'JavaScript'],
    estimatedHours: 8,
    prerequisites: ['DOM manipulation', 'State management'],
    learningOutcomes: [
      'Implement article CRUD with draft/published states',
      'Compute estimated reading time from word count',
      'Filter posts by tag and search query',
    ],
    instructions: [
      'Create feed, composer, and reader views in index.html.',
      'Implement post management and tag filtering in app.js.',
    ],
    completionCriteria: ['All milestones complete', 'Submission recorded'],
    bonusChallenges: ['Add markdown-to-HTML heading/code rendering'],
    accessLevel: 'FREE',
    starterFiles: WEB_STARTER('Blogging Platform', 'CodeOrbit Editorial'),
    requiredSubmissionFiles: ['index.html', 'styles.css', 'app.js'],
    milestones: [
      {
        title: 'Editorial Feed & Composer UI',
        description: 'Design article list and composer form.',
        instructions: 'Set up semantic layout in index.html.',
        criteria: ['index.html contains <main'],
        minutes: 60,
        verificationType: 'WORKSPACE_CHECK',
        requiredFiles: ['index.html'],
        requiredSnippets: { 'index.html': ['<main'] },
      },
      {
        title: 'Draft & Publish Workflow',
        description: 'Create and edit posts with status toggle.',
        instructions: 'Implement post CRUD in app.js.',
        criteria: ['Drafts separated from published posts'],
        minutes: 80,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Tag Filter & Reading Time',
        description: 'Filter by tags and compute reading minutes.',
        instructions: 'Add word-count reading estimator.',
        criteria: ['Reading time updates dynamically'],
        minutes: 60,
        verificationType: 'SELF_REPORTED',
      },
      {
        title: 'Final Review & Submit',
        description: 'Verify responsive reader view and submit.',
        instructions: 'Test mobile layout and submit.',
        criteria: ['Clean editorial presentation'],
        minutes: 45,
        verificationType: 'SELF_REPORTED',
      },
    ],
  }),
];

export function evaluateProjectAccess(
  project: Pick<GuidedProject, 'accessLevel'>,
  context?: EntitlementContext
) {
  return evaluateCourseAccess(
    { accessLevel: project.accessLevel, previewEnabled: false },
    context
  );
}

export function getProjectBySlug(slug: string): GuidedProject | undefined {
  return GUIDED_PROJECTS.find((p) => p.slug === slug);
}

export function getProjectById(id: string): GuidedProject | undefined {
  return GUIDED_PROJECTS.find((p) => p.id === id);
}

export function toProjectCatalogItem(
  project: GuidedProject,
  startCount = 0,
  context?: EntitlementContext
): GuidedProjectCatalogItem {
  const decision = evaluateProjectAccess(project, context);
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    category: project.category,
    difficulty: project.difficulty,
    language: project.language,
    technologies: project.technologies,
    estimatedHours: project.estimatedHours,
    prerequisites: project.prerequisites,
    milestoneCount: project.milestones.length,
    accessLevel: project.accessLevel,
    effectiveAccess: decision.accessLevel,
    published: project.published,
    startCount,
  };
}
