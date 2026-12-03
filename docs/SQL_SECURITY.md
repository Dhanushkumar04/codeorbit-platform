# SQL IDE Security Controls

1. **Per-Session Isolation:** Each user session receives an independent `:memory:` SQLite database (`DatabaseSync(':memory:')`) keyed by an HTTP-only `SameSite=Lax` session cookie (`codeorbit_sql_session`). Users cannot read or mutate another user's tables or rows.
2. **No Host Filesystem Access:** Databases are strictly in-memory; `ATTACH`, `DETACH`, `PRAGMA`, `VACUUM`, `LOAD_EXTENSION`, `sqlite_master`/`sqlite_schema` queries, and `randomblob`/`zeroblob` allocations are blocked by `validateSqlSafety()` before execution.
3. **Request & Result Bounds:**
   - SQL payload validated via Zod (`max 20 KB`).
   - Max `20` statements per request.
   - Max `500` rows returned per `SELECT` (`truncated: true` if exceeded).
   - Per-IP sliding-window rate limiting (`25 req / 60s`).
4. **Automatic Cleanup:** Idle sessions expire after `30` minutes and oldest sessions evict at `200` active sessions.
