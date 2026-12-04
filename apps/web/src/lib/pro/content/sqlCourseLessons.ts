import { CourseLesson } from '@codeorbit/shared';

const COURSE_ID = 'course-sql-for-data-analysis';

export const SQL_COURSE_LESSONS: CourseLesson[] = [
  // Module 1: Querying Relational Tables
  {
    id: 'sql-l1',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-1',
    slug: 'sql-select-and-projections',
    title: 'Selecting Columns and Aliasing Output',
    introduction:
      'SQL (Structured Query Language) lets you retrieve and reshape relational data declaratively. In this preview lesson, you will query specific columns and format output headers with AS.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 10,
    accessLevel: 'PRO_PREVIEW',
    previewEnabled: true,
    order: 1,
    learningObjectives: [
      'Select explicit columns instead of SELECT * in analytical queries',
      'Rename output columns using AS aliases',
    ],
    sections: [
      {
        id: 'sec-sql-1-1',
        heading: 'Explicit Projections',
        paragraphs: [
          'Listing exact column names makes analytical queries faster, clearer, and resilient to schema additions.',
        ],
        syntax: 'SELECT col1, col2 AS alias_name FROM table_name;',
        example: {
          id: 'ex-sql-1-1',
          title: 'Querying Customers',
          language: 'sql',
          code: `SELECT id, name AS customer_name, country\nFROM customers\nLIMIT 5;`,
          expectedOutput: 'Returns up to 5 customer rows with id, customer_name, and country.',
          executable: true,
        },
      },
    ],
    summary: [
      'Prefer explicit column lists over SELECT *.',
      'Use AS to give computed or raw columns readable names.',
    ],
    relatedTutorialHref: '/sql',
  },
  {
    id: 'sql-l2',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-1',
    slug: 'filtering-with-where',
    title: 'Filtering Rows with WHERE, AND, OR, and IN',
    introduction:
      'The WHERE clause restricts which rows are included in your query before any grouping or sorting happens.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 12,
    accessLevel: 'PRO_PREVIEW',
    previewEnabled: true,
    order: 2,
    learningObjectives: [
      'Filter rows with comparison operators (=, !=, >, <, BETWEEN)',
      'Combine conditions safely with parentheses, AND, OR, and IN',
    ],
    sections: [
      {
        id: 'sec-sql-2-1',
        heading: 'Combining Predicates',
        paragraphs: [
          'Always use parentheses when mixing AND and OR so operator precedence is unambiguous.',
        ],
        example: {
          id: 'ex-sql-2-1',
          title: 'Filtering Orders by Status and Amount',
          language: 'sql',
          code: `SELECT id, customer_id, total_amount, status\nFROM orders\nWHERE status IN ('completed', 'shipped')\n  AND total_amount >= 100;`,
          expectedOutput: 'Returns completed or shipped orders with total_amount >= 100.',
          executable: true,
        },
      },
    ],
    summary: [
      'WHERE filters individual rows before aggregation.',
      'IN checks membership against a list of values cleanly.',
    ],
  },
  {
    id: 'sql-l3',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-1',
    slug: 'sorting-and-limiting-results',
    title: 'ORDER BY, LIMIT, and Pagination Patterns',
    introduction:
      'Relational tables have no guaranteed row order unless you specify ORDER BY.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 11,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 3,
    learningObjectives: [
      'Sort ascending (ASC) and descending (DESC) across multiple columns',
      'Extract top-N records with ORDER BY + LIMIT',
    ],
    sections: [
      {
        id: 'sec-sql-3-1',
        heading: 'Deterministic Top-N Queries',
        paragraphs: [
          'Combine a descending sort with LIMIT to answer "top 5 products" or "most recent orders" questions.',
        ],
        example: {
          id: 'ex-sql-3-1',
          title: 'Top 5 Highest-Value Orders',
          language: 'sql',
          code: `SELECT id, customer_id, total_amount\nFROM orders\nORDER BY total_amount DESC, id ASC\nLIMIT 5;`,
          expectedOutput: 'Top 5 orders sorted by highest total_amount.',
          executable: true,
        },
      },
    ],
    summary: [
      'Always include a tie-breaker column in ORDER BY when paginating.',
    ],
  },
  {
    id: 'sql-l4',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-1',
    slug: 'pattern-matching-and-nulls',
    title: 'LIKE, Wildcards, and Handling NULL Values',
    introduction:
      'NULL represents an unknown or missing value—not zero or an empty string—and requires IS NULL / IS NOT NULL.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 4,
    learningObjectives: [
      'Match text patterns with LIKE (% and _)',
      'Check missing values with IS NULL and substitute defaults with COALESCE',
    ],
    sections: [
      {
        id: 'sec-sql-4-1',
        heading: 'Three-Valued Logic with NULL',
        paragraphs: [
          'Comparing col = NULL always evaluates to UNKNOWN, never TRUE. Always write col IS NULL.',
        ],
        example: {
          id: 'ex-sql-4-1',
          title: 'Finding Customers by Domain',
          language: 'sql',
          code: `SELECT id, name, email\nFROM customers\nWHERE email LIKE '%@example.com'\nORDER BY name ASC;`,
          expectedOutput: 'Customers whose email ends with @example.com.',
          executable: true,
        },
      },
    ],
    summary: [
      'Use IS NULL / IS NOT NULL instead of = NULL.',
      'COALESCE(a, b) returns the first non-NULL expression.',
    ],
  },

  // Module 2: Aggregations and Grouping
  {
    id: 'sql-l5',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-2',
    slug: 'aggregate-functions',
    title: 'COUNT, SUM, AVG, MIN, and MAX',
    introduction:
      'Aggregate functions collapse many rows into single summary metrics for KPI dashboards and reports.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 5,
    learningObjectives: [
      'Distinguish COUNT(*) from COUNT(column)',
      'Compute totals, averages, and extremes cleanly',
    ],
    sections: [
      {
        id: 'sec-sql-5-1',
        heading: 'Summarizing Table Metrics',
        paragraphs: [
          'COUNT(*) counts all rows including NULLs, whereas COUNT(col) counts only non-NULL values in that column.',
        ],
        example: {
          id: 'ex-sql-5-1',
          title: 'Overall Order Summary',
          language: 'sql',
          code: `SELECT\n  COUNT(*) AS total_orders,\n  ROUND(SUM(total_amount), 2) AS gross_revenue,\n  ROUND(AVG(total_amount), 2) AS avg_order_value\nFROM orders;`,
          expectedOutput: 'Single summary row with order count, revenue, and average order value.',
          executable: true,
        },
      },
    ],
    summary: [
      'Aggregate functions ignore NULL values (except COUNT(*)).',
    ],
  },
  {
    id: 'sql-l6',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-2',
    slug: 'grouping-with-group-by',
    title: 'Summarizing Categories with GROUP BY',
    introduction:
      'GROUP BY partitions rows into buckets so aggregate functions compute one summary row per category.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 6,
    learningObjectives: [
      'Group rows by one or more categorical columns',
      'Ensure every non-aggregated SELECT column appears in GROUP BY',
    ],
    sections: [
      {
        id: 'sec-sql-6-1',
        heading: 'Per-Category Rollups',
        paragraphs: [
          'Every column in SELECT that is not inside an aggregate function should be listed in GROUP BY.',
        ],
        example: {
          id: 'ex-sql-6-1',
          title: 'Orders by Status',
          language: 'sql',
          code: `SELECT\n  status,\n  COUNT(*) AS order_count,\n  ROUND(SUM(total_amount), 2) AS revenue\nFROM orders\nGROUP BY status\nORDER BY revenue DESC;`,
          expectedOutput: 'One row per order status with count and total revenue.',
          executable: true,
        },
      },
    ],
    summary: [
      'GROUP BY produces one output row per distinct group.',
    ],
  },
  {
    id: 'sql-l7',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-2',
    slug: 'filtering-groups-with-having',
    title: 'Post-Aggregation Filtering with HAVING',
    introduction:
      'WHERE filters rows before grouping; HAVING filters groups after aggregate functions have been computed.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 7,
    learningObjectives: [
      'Filter aggregated groups using HAVING',
      'Combine WHERE and HAVING in the right logical order',
    ],
    sections: [
      {
        id: 'sec-sql-7-1',
        heading: 'WHERE vs HAVING',
        paragraphs: [
          'Use WHERE for row-level conditions (faster because it shrinks the input early) and HAVING for conditions on COUNT(), SUM(), or AVG().',
        ],
        example: {
          id: 'ex-sql-7-1',
          title: 'High-Volume Customers',
          language: 'sql',
          code: `SELECT customer_id, COUNT(*) AS order_count\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY order_count DESC;`,
          expectedOutput: 'Customers who placed at least 2 orders.',
          executable: true,
        },
      },
    ],
    summary: [
      'Execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.',
    ],
  },
  {
    id: 'sql-l8',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-2',
    slug: 'distinct-and-conditional-case',
    title: 'DISTINCT Counts and CASE WHEN Bucketing',
    introduction:
      'CASE WHEN lets you classify rows into custom segments directly inside SQL queries.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 8,
    learningObjectives: [
      'Count unique entities with COUNT(DISTINCT col)',
      'Segment numeric values into buckets with CASE WHEN',
    ],
    sections: [
      {
        id: 'sec-sql-8-1',
        heading: 'Conditional Aggregation',
        paragraphs: [
          'Combining CASE WHEN with SUM() or COUNT() lets you compute multiple segment metrics in a single table scan.',
        ],
        example: {
          id: 'ex-sql-8-1',
          title: 'Order Size Tiers',
          language: 'sql',
          code: `SELECT\n  CASE\n    WHEN total_amount >= 200 THEN 'High'\n    WHEN total_amount >= 75 THEN 'Medium'\n    ELSE 'Low'\n  END AS order_tier,\n  COUNT(*) AS order_count\nFROM orders\nGROUP BY order_tier;`,
          expectedOutput: 'Order counts bucketed into High, Medium, and Low tiers.',
          executable: true,
        },
      },
    ],
    summary: [
      'CASE WHEN brings conditional logic into SELECT and GROUP BY.',
    ],
  },

  // Module 3: Joining Multiple Tables
  {
    id: 'sql-l9',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-3',
    slug: 'primary-and-foreign-keys',
    title: 'Understanding Table Relationships and Keys',
    introduction:
      'Normalized databases split entities into separate tables connected by primary keys and foreign keys to avoid redundant data.',
    lessonType: 'TEXT',
    estimatedMinutes: 11,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 9,
    learningObjectives: [
      'Identify primary keys and foreign keys in a schema',
      'Recognize one-to-many and many-to-many relationships',
    ],
    sections: [
      {
        id: 'sec-sql-9-1',
        heading: 'Relational Integrity',
        paragraphs: [
          'A primary key uniquely identifies every row in a table (e.g. customers.id). A foreign key (e.g. orders.customer_id) references that primary key to link records.',
        ],
        note: 'Always verify the join cardinality (1:1, 1:N, M:N) before joining so you do not accidentally double-count rows.',
      },
    ],
    summary: [
      'Primary keys uniquely identify rows; foreign keys link related tables.',
    ],
  },
  {
    id: 'sql-l10',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-3',
    slug: 'inner-joins',
    title: 'Combining Matching Rows with INNER JOIN',
    introduction:
      'INNER JOIN returns rows where a matching key exists in both tables.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 10,
    learningObjectives: [
      'Write explicit INNER JOIN ... ON conditions',
      'Qualify ambiguous column names with table aliases',
    ],
    sections: [
      {
        id: 'sec-sql-10-1',
        heading: 'Explicit Join Syntax',
        paragraphs: [
          'Always use explicit JOIN ... ON syntax rather than comma-separated tables in FROM.',
        ],
        example: {
          id: 'ex-sql-10-1',
          title: 'Joining Orders with Customers',
          language: 'sql',
          code: `SELECT\n  o.id AS order_id,\n  c.name AS customer_name,\n  o.total_amount\nFROM orders o\nINNER JOIN customers c ON o.customer_id = c.id\nORDER BY o.total_amount DESC\nLIMIT 5;`,
          expectedOutput: 'Top 5 orders paired with each customer’s name.',
          executable: true,
        },
      },
    ],
    summary: [
      'INNER JOIN keeps only rows with matching keys in both tables.',
      'Short table aliases (o, c) keep multi-table queries readable.',
    ],
  },
  {
    id: 'sql-l11',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-3',
    slug: 'left-joins-and-unmatched-rows',
    title: 'Preserving Records with LEFT JOIN',
    introduction:
      'LEFT JOIN preserves all rows from the left table even when no matching row exists in the right table.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 11,
    learningObjectives: [
      'Keep unmatched left-table rows with LEFT JOIN',
      'Find missing relationships using WHERE right.id IS NULL',
    ],
    sections: [
      {
        id: 'sec-sql-11-1',
        heading: 'Preserving Zero-Activity Entities',
        paragraphs: [
          'When reporting "orders per customer including customers with 0 orders", use LEFT JOIN and COUNT(o.id) instead of COUNT(*).',
        ],
        example: {
          id: 'ex-sql-11-1',
          title: 'All Customers and Order Counts',
          language: 'sql',
          code: `SELECT\n  c.name,\n  COUNT(o.id) AS order_count,\n  COALESCE(SUM(o.total_amount), 0) AS total_spent\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nGROUP BY c.id, c.name\nORDER BY total_spent DESC;`,
          expectedOutput: 'Every customer with their order count and total spend (0 if none).',
          executable: true,
        },
      },
    ],
    summary: [
      'Use COUNT(right.id) with LEFT JOIN so unmatched rows count as 0.',
    ],
  },
  {
    id: 'sql-l12',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-3',
    slug: 'multi-table-analytical-queries',
    title: 'Joining Three or More Tables Cleanly',
    introduction:
      'Real-world analytical schemas frequently connect customers, orders, order items, and products across multiple hops.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 15,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 12,
    learningObjectives: [
      'Chain multiple JOIN clauses cleanly',
      'Compute product-level revenue across joined line items',
    ],
    sections: [
      {
        id: 'sec-sql-12-1',
        heading: 'Chaining Joins',
        paragraphs: [
          'Each JOIN attaches another table to the working row set using its foreign-key relationship.',
        ],
        example: {
          id: 'ex-sql-12-1',
          title: 'Product Revenue Breakdown',
          language: 'sql',
          code: `SELECT\n  p.name AS product_name,\n  SUM(oi.quantity) AS units_sold,\n  ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue\nFROM order_items oi\nINNER JOIN products p ON oi.product_id = p.id\nGROUP BY p.id, p.name\nORDER BY revenue DESC;`,
          expectedOutput: 'Units sold and revenue grouped by product.',
          executable: true,
        },
      },
    ],
    summary: [
      'Chain JOINs one relationship at a time and verify row counts.',
    ],
  },

  // Module 4: Subqueries and Analytical Patterns
  {
    id: 'sql-l13',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-4',
    slug: 'scalar-and-list-subqueries',
    title: 'Filtering with Subqueries in WHERE',
    introduction:
      'Subqueries let you compare rows against dynamically computed thresholds such as the overall average order value.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 13,
    learningObjectives: [
      'Write scalar subqueries that return a single benchmark value',
      'Use IN (SELECT ...) for list membership filtering',
    ],
    sections: [
      {
        id: 'sec-sql-13-1',
        heading: 'Above-Average Comparisons',
        paragraphs: [
          'A scalar subquery inside WHERE runs once and supplies a single value to compare against.',
        ],
        example: {
          id: 'ex-sql-13-1',
          title: 'Orders Above Average',
          language: 'sql',
          code: `SELECT id, total_amount\nFROM orders\nWHERE total_amount > (SELECT AVG(total_amount) FROM orders)\nORDER BY total_amount DESC;`,
          expectedOutput: 'Orders whose total_amount exceeds the global average.',
          executable: true,
        },
      },
    ],
    summary: [
      'Scalar subqueries return one row and one column for dynamic thresholds.',
    ],
  },
  {
    id: 'sql-l14',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-4',
    slug: 'common-table-expressions',
    title: 'Structuring Complex Queries with WITH (CTEs)',
    introduction:
      'Common Table Expressions (CTEs) break complex multi-step transformations into named, readable building blocks.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 15,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 14,
    learningObjectives: [
      'Define named intermediate result sets with WITH',
      'Chain multiple CTEs to make analytical logic self-documenting',
    ],
    sections: [
      {
        id: 'sec-sql-14-1',
        heading: 'Readable Step-by-Step SQL',
        paragraphs: [
          'Instead of nesting subqueries inside FROM, define each intermediate aggregation as a named CTE.',
        ],
        example: {
          id: 'ex-sql-14-1',
          title: 'Customer Spend Tier CTE',
          language: 'sql',
          code: `WITH customer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS lifetime_spend\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT\n  c.name,\n  ROUND(ct.lifetime_spend, 2) AS lifetime_spend\nFROM customer_totals ct\nINNER JOIN customers c ON c.id = ct.customer_id\nORDER BY ct.lifetime_spend DESC;`,
          expectedOutput: 'Customers ranked by lifetime spend using a CTE.',
          executable: true,
        },
      },
    ],
    summary: [
      'CTEs improve readability and maintainability of multi-stage SQL.',
    ],
  },
  {
    id: 'sql-l15',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-4',
    slug: 'window-functions-intro',
    title: 'Ranking and Running Totals with OVER()',
    introduction:
      'Window functions compute rankings, running totals, and group comparisons across related rows without collapsing them into one row per group.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 16,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 15,
    learningObjectives: [
      'Rank rows with RANK() and ROW_NUMBER() OVER (...)',
      'Partition calculations with PARTITION BY',
    ],
    sections: [
      {
        id: 'sec-sql-15-1',
        heading: 'Window Functions vs GROUP BY',
        paragraphs: [
          'Unlike GROUP BY, window functions preserve every input row while adding computed context from a window of rows.',
        ],
        example: {
          id: 'ex-sql-15-1',
          title: 'Ranking Orders by Value',
          language: 'sql',
          code: `SELECT\n  id,\n  customer_id,\n  total_amount,\n  RANK() OVER (ORDER BY total_amount DESC) AS value_rank\nFROM orders\nLIMIT 6;`,
          expectedOutput: 'Orders with their overall rank by total_amount.',
          executable: true,
        },
      },
    ],
    summary: [
      'OVER() defines the window of rows for ranking or running aggregates.',
    ],
  },
  {
    id: 'sql-l16',
    courseId: COURSE_ID,
    moduleId: 'mod-sql-4',
    slug: 'building-a-cohort-summary',
    title: 'End-to-End Analytical Query Design',
    introduction:
      'Combine CTEs, joins, conditional aggregation, and sorting into a clean analytical report.',
    lessonType: 'SQL_LAB',
    estimatedMinutes: 16,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 16,
    learningObjectives: [
      'Design a multi-step SQL report from raw tables to final KPIs',
      'Verify edge cases such as NULLs and zero-count groups',
    ],
    sections: [
      {
        id: 'sec-sql-16-1',
        heading: 'Putting It All Together',
        paragraphs: [
          'A strong analytical query separates data preparation (CTEs), enrichment (JOINs), and presentation (SELECT + ORDER BY).',
        ],
        example: {
          id: 'ex-sql-16-1',
          title: 'Country Revenue Summary',
          language: 'sql',
          code: `WITH country_orders AS (\n  SELECT\n    c.country,\n    o.id AS order_id,\n    o.total_amount\n  FROM customers c\n  LEFT JOIN orders o ON c.id = o.customer_id\n)\nSELECT\n  country,\n  COUNT(order_id) AS orders,\n  ROUND(COALESCE(SUM(total_amount), 0), 2) AS total_revenue\nFROM country_orders\nGROUP BY country\nORDER BY total_revenue DESC;`,
          expectedOutput: 'Order count and total revenue per country.',
          executable: true,
        },
      },
    ],
    summary: [
      'Combine CTEs, LEFT JOINs, and COALESCE for reliable analytical reports.',
    ],
  },
];
