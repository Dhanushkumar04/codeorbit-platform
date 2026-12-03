import type { DatabaseSync } from 'node:sqlite';

export const SAMPLE_DATABASE_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE departments (
  department_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  budget REAL NOT NULL
);

CREATE TABLE employees (
  employee_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  department_id INTEGER NOT NULL,
  manager_id INTEGER,
  salary REAL NOT NULL,
  hire_date TEXT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  FOREIGN KEY (manager_id) REFERENCES employees(employee_id)
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock_qty INTEGER NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  total_amount REAL NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

INSERT INTO departments (department_id, name, location, budget) VALUES
  (1, 'Engineering', 'San Francisco', 950000.00),
  (2, 'Product', 'New York', 420000.00),
  (3, 'Marketing', 'Austin', 310000.00),
  (4, 'Data Science', 'Seattle', 540000.00),
  (5, 'Support', 'Remote', 220000.00);

INSERT INTO employees (employee_id, first_name, last_name, email, department_id, manager_id, salary, hire_date) VALUES
  (1, 'Elena', 'Rostova', 'elena@codeorbit.dev', 1, NULL, 185000.00, '2021-03-15'),
  (2, 'Alice', 'Chen', 'alice@codeorbit.dev', 1, 1, 145000.00, '2022-06-01'),
  (3, 'Marcus', 'Vance', 'marcus@codeorbit.dev', 1, 1, 138000.00, '2022-09-12'),
  (4, 'Priya', 'Nair', 'priya@codeorbit.dev', 2, 1, 132000.00, '2023-01-10'),
  (5, 'Liam', 'OConnor', 'liam@codeorbit.dev', 3, NULL, 105000.00, '2023-04-22'),
  (6, 'Sofia', 'Martinez', 'sofia@codeorbit.dev', 4, 1, 152000.00, '2022-11-05'),
  (7, 'Noah', 'Kim', 'noah@codeorbit.dev', 4, 6, 128000.00, '2024-02-14'),
  (8, 'Maya', 'Patel', 'maya@codeorbit.dev', 5, 4, 88000.00, '2024-07-01');

INSERT INTO customers (customer_id, full_name, email, city, country, created_at) VALUES
  (1, 'Apex Systems', 'billing@apex.io', 'Chicago', 'USA', '2024-01-12'),
  (2, 'Nova Labs', 'ops@novalabs.co', 'Toronto', 'Canada', '2024-02-20'),
  (3, 'Orbit Academy', 'admin@orbitacademy.edu', 'London', 'UK', '2024-03-08'),
  (4, 'Vertex AI', 'finance@vertex.ai', 'Berlin', 'Germany', '2024-04-19'),
  (5, 'Pixel Forge', 'team@pixelforge.dev', 'Tokyo', 'Japan', '2024-05-25'),
  (6, 'BrightPath', 'hello@brightpath.org', 'Sydney', 'Australia', '2024-08-03');

INSERT INTO products (product_id, name, category, price, stock_qty) VALUES
  (1, 'CodeOrbit Pro Annual', 'Subscription', 149.00, 999),
  (2, 'Python Mastery Kit', 'Course', 49.50, 500),
  (3, 'DSA Interview Pack', 'Course', 79.00, 350),
  (4, 'Team Seat Bundle (10x)', 'Enterprise', 899.00, 120),
  (5, 'SQL & DB Workbook', 'Ebook', 29.99, 750),
  (6, 'Mechanical Dev Keyboard', 'Hardware', 169.95, 42);

INSERT INTO orders (order_id, customer_id, product_id, quantity, total_amount, order_date, status) VALUES
  (1, 1, 4, 2, 1798.00, '2025-01-05', 'Completed'),
  (2, 2, 1, 5, 745.00, '2025-01-12', 'Completed'),
  (3, 3, 2, 10, 495.00, '2025-01-18', 'Completed'),
  (4, 1, 6, 3, 509.85, '2025-02-02', 'Shipped'),
  (5, 4, 3, 4, 316.00, '2025-02-14', 'Completed'),
  (6, 5, 5, 1, 29.99, '2025-02-20', 'Cancelled'),
  (7, 2, 6, 1, 169.95, '2025-03-01', 'Pending'),
  (8, 3, 1, 2, 298.00, '2025-03-10', NULL);
`;

export function seedSampleDatabase(db: DatabaseSync): void {
  db.exec(SAMPLE_DATABASE_SQL);
}
