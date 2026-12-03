# SQL IDE Architecture (Phase 3)

CodeOrbit's SQL Online IDE (`/sql`) is a dedicated 3-pane database workspace powered by Node.js 22's built-in **SQLite 3** (`node:sqlite` `DatabaseSync(':memory:')`), completely separate from the Judge0 CE programming-language execution service.

## Components
1. **Frontend (`apps/web/src/components/sql/*`):**
   - `SqlHeader`: Navigation switcher (`Compiler` `/compiler/python` ↔ `SQL IDE` `/sql`) and Light/Dark theme toggle.
   - `DatabaseExplorer`: Displays `codeorbit_sample.db`, expandable/collapsible tables, column names, SQLite data types, primary key (`PK`) icons, nullable indicators (`?`), row counts, and 1-click table preview.
   - `SqlEditorPane`: Monaco SQL editor with keyword/table/column autocomplete, `Run Query` (`Ctrl+Enter`), `Format`, `Clear`, `Reset DB`, and 10 ready-to-run `SQL_EXAMPLES`.
   - `SqlResultsPane`: Renders multi-statement query result tables, `NULL` badges, row counts, DML `changes` counts, duration (`ms`), empty states, and SQL error alerts.
2. **Session-Isolated SQLite Engine (`apps/web/src/lib/sql/sessionManager.ts`):**
   - Each browser session (`codeorbit_sql_session` HTTP-only cookie) gets an isolated `:memory:` `DatabaseSync` instance seeded with the sample database.
   - LRU/TTL eviction (`200` max sessions, `30m` idle TTL).
   - Multi-statement splitter (`splitSqlStatements`) distinguishes `QUERY` (`SELECT`/`WITH`/`VALUES`/`EXPLAIN`) from `MUTATION` (`CREATE`/`INSERT`/`UPDATE`/`DELETE`) and refreshes the Database Explorer schema after every execution.
