import { z } from 'zod';

export const SqlExecuteRequestSchema = z.object({
  sql: z
    .string()
    .min(1, 'SQL query cannot be empty')
    .max(20_000, 'SQL query exceeds 20KB limit'),
});

export type SqlExecuteRequest = z.infer<typeof SqlExecuteRequestSchema>;

export interface ColumnSchema {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isNullable: boolean;
}

export interface TableSchema {
  name: string;
  rowCount: number;
  columns: ColumnSchema[];
}

export interface SqlStatementResult {
  statementIndex: number;
  sql: string;
  kind: 'QUERY' | 'MUTATION';
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  changes: number;
  truncated: boolean;
  durationMs: number;
}

export interface SqlExecuteResponse {
  results: SqlStatementResult[];
  schema: TableSchema[];
  totalDurationMs: number;
}

export interface SqlExample {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export const SQL_EXAMPLES: SqlExample[] = [
  {
    id: 'select-employees',
    title: '1. Select all employees',
    description: 'Retrieve all columns and rows from the employees table',
    sql: 'SELECT * FROM employees;\n',
  },
  {
    id: 'filter-department',
    title: '2. Filter employees by department',
    description: 'Find employees in the Engineering department (department_id = 1)',
    sql: 'SELECT first_name, last_name, salary, hire_date\nFROM employees\nWHERE department_id = 1\nORDER BY salary DESC;\n',
  },
  {
    id: 'sort-products',
    title: '3. Sort products by price',
    description: 'List products ordered from highest to lowest price',
    sql: 'SELECT product_id, name, category, price, stock_qty\nFROM products\nORDER BY price DESC;\n',
  },
  {
    id: 'count-by-dept',
    title: '4. Count employees in each department',
    description: 'Group employees by department and compute headcount & average salary',
    sql: 'SELECT d.name AS department, COUNT(e.employee_id) AS employee_count, ROUND(AVG(e.salary), 2) AS avg_salary\nFROM departments d\nLEFT JOIN employees e ON d.department_id = e.department_id\nGROUP BY d.department_id, d.name\nHAVING COUNT(e.employee_id) >= 1\nORDER BY employee_count DESC;\n',
  },
  {
    id: 'customers-with-orders',
    title: '5. Find customers with orders',
    description: 'Inner join customers and orders to see purchase activity',
    sql: 'SELECT DISTINCT c.customer_id, c.full_name, c.city, o.order_id, o.total_amount, o.status\nFROM customers c\nINNER JOIN orders o ON c.customer_id = o.customer_id\nORDER BY o.total_amount DESC;\n',
  },
  {
    id: 'total-sales',
    title: '6. Calculate total sales',
    description: 'Compute total, average, min, and max order revenue',
    sql: "SELECT COUNT(*) AS total_orders, SUM(total_amount) AS total_revenue, ROUND(AVG(total_amount), 2) AS avg_order, MIN(total_amount) AS min_order, MAX(total_amount) AS max_order\nFROM orders\nWHERE status != 'Cancelled';\n",
  },
  {
    id: 'join-emp-dept',
    title: '7. Join employees and departments',
    description: 'Combine employee records with their department name and location',
    sql: 'SELECT e.employee_id, e.first_name || \' \' || e.last_name AS full_name, d.name AS department, d.location, e.salary\nFROM employees e\nINNER JOIN departments d ON e.department_id = d.department_id\nORDER BY d.name, e.salary DESC;\n',
  },
  {
    id: 'products-above-avg',
    title: '8. Find products above average price',
    description: 'Use a subquery to find products priced above the catalog average',
    sql: 'SELECT name, category, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price DESC;\n',
  },
  {
    id: 'update-employee',
    title: '9. Update an employee record',
    description: 'Give an employee a raise and verify the updated row',
    sql: "UPDATE employees\nSET salary = salary + 5000\nWHERE first_name = 'Alice' AND last_name = 'Chen';\n\nSELECT employee_id, first_name, last_name, salary\nFROM employees\nWHERE first_name = 'Alice';\n",
  },
  {
    id: 'create-populate-table',
    title: '10. Create and populate a new table',
    description: 'Create a projects table, insert rows, and query it',
    sql: "CREATE TABLE projects (\n  project_id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  department_id INTEGER,\n  budget REAL\n);\n\nINSERT INTO projects (project_id, name, department_id, budget)\nVALUES\n  (1, 'CodeOrbit IDE', 1, 150000.00),\n  (2, 'Cloud Sandbox', 1, 95000.00),\n  (3, 'Campus Outreach', 3, 45000.00);\n\nSELECT * FROM projects;\n",
  },
];
