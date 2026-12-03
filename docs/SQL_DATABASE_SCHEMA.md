# SQL Sample Database Schema (`codeorbit_sample.db`)

Dialect: **SQLite 3** (`PRAGMA foreign_keys = ON`)

| Table | Rows | Key Columns & Relationships |
|---|---|---|
| `departments` | 5 | `department_id` (PK), `name` (UNIQUE), `location`, `budget` (REAL) |
| `employees` | 8 | `employee_id` (PK), `first_name`, `last_name`, `email` (UNIQUE), `department_id` (FK → `departments`), `manager_id` (nullable FK → `employees`), `salary` (REAL), `hire_date` (TEXT) |
| `customers` | 6 | `customer_id` (PK), `full_name`, `email` (UNIQUE), `city`, `country`, `created_at` (TEXT) |
| `products` | 6 | `product_id` (PK), `name`, `category`, `price` (REAL), `stock_qty` (INTEGER) |
| `orders` | 8 | `order_id` (PK), `customer_id` (FK → `customers`), `product_id` (FK → `products`), `quantity`, `total_amount` (REAL), `order_date` (TEXT), `status` (nullable TEXT) |

Demonstrates primary keys, foreign keys, `NULL` values (`employees.manager_id`, `orders.status`), decimal/numeric values, ISO date strings, and unmatched rows (`BrightPath` customer with 0 orders for `LEFT JOIN` exercises).
