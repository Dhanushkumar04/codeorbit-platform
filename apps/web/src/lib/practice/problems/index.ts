import {
  AccessLevel,
  CodingProblem,
  EntitlementDecision,
  PROBLEM_TOPICS,
  PracticeProblemsQuery,
  ProblemCatalogItem,
  ProblemDifficulty,
  ProblemTopic,
  SanitizedProblemDetail,
  TopicSummary,
} from '@codeorbit/shared';
import { EntitlementContext, isProDemoModeActive } from '@/lib/pro/entitlements';
import { EASY_PROBLEMS } from './easyProblems';
import { HARD_PROBLEMS } from './hardProblems';
import { MEDIUM_PROBLEMS } from './mediumProblems';

export const ALL_PROBLEMS: CodingProblem[] = [
  ...EASY_PROBLEMS,
  ...MEDIUM_PROBLEMS,
  ...HARD_PROBLEMS,
];

const TOPIC_METADATA: Record<
  ProblemTopic,
  { description: string; tutorialHref?: string; referenceHref?: string }
> = {
  Arrays: {
    description: 'Index manipulation, prefix sums, intervals, and in-place array algorithms.',
    tutorialHref: '/learn/python',
    referenceHref: '/reference/python',
  },
  Strings: {
    description: 'Character frequency, palindromes, sliding substrings, and pattern matching.',
    tutorialHref: '/learn/javascript',
    referenceHref: '/reference/javascript',
  },
  'Hash Maps': {
    description: 'Constant-time lookups, frequency counting, and complement indexing.',
    tutorialHref: '/learn/python',
  },
  Sorting: {
    description: 'Ordering elements, custom comparators, interval sweeps, and partitioning.',
    tutorialHref: '/learn/cpp',
  },
  Searching: {
    description: 'Linear scans, binary search variants, and binary search on answer.',
    tutorialHref: '/learn/cpp',
  },
  'Two Pointers': {
    description: 'Opposite-end and fast/slow pointer sweeps for O(N) solutions.',
    tutorialHref: '/learn/python',
  },
  'Sliding Window': {
    description: 'Fixed and variable-width contiguous window optimization.',
    tutorialHref: '/learn/javascript',
  },
  Recursion: {
    description: 'Base cases, divide-and-conquer recurrences, and tree recursion.',
    tutorialHref: '/learn/python',
  },
  Backtracking: {
    description: 'State-space exploration, subsets, permutations, and constraint pruning.',
    tutorialHref: '/learn/cpp',
  },
  'Linked Lists': {
    description: 'Pointer reversal, cycle detection, and linked node manipulation.',
    tutorialHref: '/learn/c',
  },
  Stacks: {
    description: 'LIFO evaluation, bracket matching, and monotonic stack spans.',
    tutorialHref: '/learn/java',
  },
  Queues: {
    description: 'FIFO simulation, monotonic deques, and BFS level-order processing.',
    tutorialHref: '/learn/java',
  },
  'Binary Trees': {
    description: 'Tree reconstruction, BFS level order, and bottom-up path DP.',
    tutorialHref: '/learn/cpp',
  },
  'Binary Search Trees': {
    description: 'Inorder traversal, BST invariant validation, and LCA.',
    tutorialHref: '/learn/java',
  },
  Heaps: {
    description: 'Priority queues, top-K selection, and K-way merging.',
    tutorialHref: '/learn/python',
  },
  Graphs: {
    description: 'BFS, DFS, shortest paths, topological sort, MST, and SCCs.',
    tutorialHref: '/learn/cpp',
  },
  'Dynamic Programming': {
    description: 'Overlapping subproblems, 1D/2D memoization, knapsack, and interval DP.',
    tutorialHref: '/learn/python',
  },
  'Greedy Algorithms': {
    description: 'Local optimal choices, activity selection, and reachability scans.',
    tutorialHref: '/learn/java',
  },
  Mathematics: {
    description: 'Modular arithmetic, primes, GCD, combinatorics, and number properties.',
    tutorialHref: '/learn/c',
  },
  'Bit Manipulation': {
    description: 'Bitwise XOR cancellation, bitmasks, parity, and power-of-two checks.',
    tutorialHref: '/learn/c',
  },
};

export function topicToSlug(topic: ProblemTopic): string {
  return topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function slugToTopic(slug: string): ProblemTopic | undefined {
  return PROBLEM_TOPICS.find((t) => topicToSlug(t) === slug);
}

export function evaluateProblemAccess(
  problem: Pick<CodingProblem, 'accessLevel'>,
  context?: EntitlementContext
): EntitlementDecision {
  const demoModeActive = isProDemoModeActive(context);

  if (problem.accessLevel === 'FREE') {
    return {
      allowed: true,
      accessLevel: 'FREE',
      reason: 'Free coding challenge.',
      requiresPro: false,
      demoModeActive,
    };
  }

  if (problem.accessLevel === 'PRO_PREVIEW') {
    return {
      allowed: true,
      accessLevel: 'PRO_PREVIEW',
      reason: 'PRO preview challenge open to solve.',
      requiresPro: true,
      demoModeActive,
    };
  }

  if (demoModeActive) {
    return {
      allowed: true,
      accessLevel: 'PRO_DEMO_ACCESS',
      reason: 'Unlocked via local development PRO demo entitlement.',
      requiresPro: true,
      demoModeActive: true,
    };
  }

  return {
    allowed: false,
    accessLevel: 'PRO_LOCKED',
    reason: 'This coding challenge requires CodeOrbit PRO.',
    requiresPro: true,
    demoModeActive: false,
  };
}

export function evaluateEditorialAccess(
  problem: Pick<CodingProblem, 'editorialAccess'>,
  context?: EntitlementContext
): AccessLevel {
  if (problem.editorialAccess === 'FREE') return 'FREE';
  if (isProDemoModeActive(context)) return 'PRO_DEMO_ACCESS';
  return 'PRO_LOCKED';
}

export function getRawProblemBySlug(slug: string): CodingProblem | undefined {
  return ALL_PROBLEMS.find((p) => p.slug === slug);
}

export function getRawProblemById(id: string): CodingProblem | undefined {
  return ALL_PROBLEMS.find((p) => p.id === id);
}

export function toProblemCatalogItem(
  problem: CodingProblem,
  context?: EntitlementContext
): ProblemCatalogItem {
  const decision = evaluateProblemAccess(problem, context);
  return {
    id: problem.id,
    number: problem.number,
    slug: problem.slug,
    title: problem.title,
    difficulty: problem.difficulty,
    topics: problem.topics,
    estimatedMinutes: problem.estimatedMinutes,
    executionMode: problem.executionMode,
    supportedLanguages: problem.supportedLanguages,
    accessLevel: problem.accessLevel,
    effectiveAccess: decision.accessLevel,
    editorialAccess: problem.editorialAccess,
    hasEditorial: problem.editorial.length > 0,
    createdAt: problem.createdAt,
  };
}

export function sanitizeProblemDetail(
  problem: CodingProblem,
  context?: EntitlementContext
): SanitizedProblemDetail {
  const decision = evaluateProblemAccess(problem, context);
  const editorialAccess = evaluateEditorialAccess(problem, context);
  const editorialLocked = editorialAccess === 'PRO_LOCKED';

  return {
    id: problem.id,
    number: problem.number,
    slug: problem.slug,
    title: problem.title,
    statement: decision.allowed
      ? problem.statement
      : 'This premium coding challenge requires CodeOrbit PRO to view the full problem statement and submit solutions.',
    inputFormat: decision.allowed ? problem.inputFormat : 'Requires CodeOrbit PRO.',
    outputFormat: decision.allowed ? problem.outputFormat : 'Requires CodeOrbit PRO.',
    constraints: decision.allowed ? problem.constraints : [],
    examples: decision.allowed ? problem.examples : [],
    difficulty: problem.difficulty,
    topics: problem.topics,
    estimatedMinutes: problem.estimatedMinutes,
    executionMode: problem.executionMode,
    functionSpec: problem.functionSpec,
    supportedLanguages: problem.supportedLanguages,
    starterCode: decision.allowed ? problem.starterCode : {},
    accessLevel: problem.accessLevel,
    effectiveAccess: decision.accessLevel,
    hints: decision.allowed ? problem.hints : [],
    editorial: decision.allowed && !editorialLocked ? problem.editorial : null,
    editorialLocked: !decision.allowed || editorialLocked,
    visibleTestCount: problem.testCases.filter((t) => !t.isHidden).length,
    hiddenTestCount: problem.testCases.filter((t) => t.isHidden).length,
    relatedSlugs: problem.relatedSlugs,
    relatedCourseSlug: problem.relatedCourseSlug,
    relatedTutorialHref: problem.relatedTutorialHref,
    relatedReferenceHref: problem.relatedReferenceHref,
  };
}

export function queryProblems(
  query: PracticeProblemsQuery = {},
  userState?: {
    solvedIds?: Set<string>;
    attemptedIds?: Set<string>;
    bookmarkedIds?: Set<string>;
  },
  context?: EntitlementContext
): ProblemCatalogItem[] {
  const q = query.q?.trim().toLowerCase() ?? '';
  const diff = query.difficulty ?? 'all';
  const topic = query.topic?.trim().toLowerCase() ?? '';
  const lang = query.language?.trim().toLowerCase() ?? '';
  const status = query.status ?? 'all';
  const access = query.access ?? 'all';
  const mode = query.mode ?? 'all';
  const sort = query.sort ?? 'id';

  const solved = userState?.solvedIds ?? new Set<string>();
  const attempted = userState?.attemptedIds ?? new Set<string>();
  const bookmarked = userState?.bookmarkedIds ?? new Set<string>();

  const filtered = ALL_PROBLEMS.filter((p) => {
    if (q) {
      const haystack = [
        p.id,
        String(p.number),
        p.title,
        p.statement,
        ...p.topics,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (diff !== 'all' && p.difficulty !== diff) return false;

    if (
      topic &&
      topic !== 'all' &&
      !p.topics.some(
        (t) => t.toLowerCase() === topic || topicToSlug(t) === topic
      )
    ) {
      return false;
    }

    if (
      lang &&
      lang !== 'all' &&
      !p.supportedLanguages.some((l) => l.toLowerCase() === lang)
    ) {
      return false;
    }

    if (access !== 'all' && p.accessLevel !== access) return false;
    if (mode !== 'all' && p.executionMode !== mode) return false;

    if (status === 'solved' && !solved.has(p.id)) return false;
    if (status === 'attempted' && (!attempted.has(p.id) || solved.has(p.id))) {
      return false;
    }
    if (status === 'unsolved' && solved.has(p.id)) return false;
    if (status === 'bookmarked' && !bookmarked.has(p.id)) return false;

    return true;
  });

  const diffRank: Record<ProblemDifficulty, number> = {
    Easy: 1,
    Medium: 2,
    Hard: 3,
  };

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'difficulty') {
      return diffRank[a.difficulty] - diffRank[b.difficulty] || a.number - b.number;
    }
    if (sort === 'recent') {
      return b.number - a.number;
    }
    if (sort === 'status') {
      const rank = (id: string) =>
        solved.has(id) ? 2 : attempted.has(id) ? 1 : 0;
      return rank(a.id) - rank(b.id) || a.number - b.number;
    }
    if (sort === 'recommended') {
      const score = (p: CodingProblem) =>
        (p.accessLevel === 'FREE' ? 2 : 0) +
        (solved.has(p.id) ? 0 : 3) +
        (p.difficulty === 'Easy' ? 1 : 0);
      return score(b) - score(a) || a.number - b.number;
    }
    return a.number - b.number;
  });

  return sorted.map((p) => toProblemCatalogItem(p, context));
}

export function getTopicSummaries(
  solvedIds: Set<string> = new Set()
): TopicSummary[] {
  const summaries: TopicSummary[] = [];

  for (const topic of PROBLEM_TOPICS) {
    const matching = ALL_PROBLEMS.filter((p) => p.topics.includes(topic));
    if (matching.length === 0) continue;

    const solvedCount = matching.filter((p) => solvedIds.has(p.id)).length;
    const meta = TOPIC_METADATA[topic];

    summaries.push({
      slug: topicToSlug(topic),
      name: topic,
      description: meta.description,
      totalProblems: matching.length,
      easyCount: matching.filter((p) => p.difficulty === 'Easy').length,
      mediumCount: matching.filter((p) => p.difficulty === 'Medium').length,
      hardCount: matching.filter((p) => p.difficulty === 'Hard').length,
      solvedCount,
      progressPercentage: Math.round((solvedCount / matching.length) * 100),
      relatedTutorialHref: meta.tutorialHref,
      relatedReferenceHref: meta.referenceHref,
    });
  }

  return summaries;
}

export function getAdjacentProblems(slug: string): {
  prev: { slug: string; title: string; number: number } | null;
  next: { slug: string; title: string; number: number } | null;
} {
  const idx = ALL_PROBLEMS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  const prev = idx > 0 ? ALL_PROBLEMS[idx - 1] : null;
  const next = idx < ALL_PROBLEMS.length - 1 ? ALL_PROBLEMS[idx + 1] : null;
  return {
    prev: prev ? { slug: prev.slug, title: prev.title, number: prev.number } : null,
    next: next ? { slug: next.slug, title: next.title, number: next.number } : null,
  };
}
