# SQL Execution API Reference

All SQL endpoints manage session isolation automatically via the `codeorbit_sql_session` HTTP-only cookie (or optional `x-sql-session` header).

## `GET /api/sql/schema`
Returns the current session's database name, dialect (`SQLite 3`), and `TableSchema[]` (table name, row count, columns with `name`, `type`, `isPrimaryKey`, `isNullable`).

## `POST /api/sql/execute`
Executes one or more SQLite statements against the caller's isolated session database.
- **Request:** `{ "sql": "SELECT * FROM employees;" }` (`1..20,000` chars)
- **Response (`200`):** `{ results: SqlStatementResult[], schema: TableSchema[], totalDurationMs: number }`
- **Errors (`400` / `429`):** Validation errors, blocked SQL constructs, SQLite syntax/runtime errors, or rate-limit exceeded.

## `POST /api/sql/reset`
Closes and recreates the caller's `:memory:` SQLite database with the original 5-table sample dataset, returning `{ message, tables }`.
