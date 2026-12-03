# Project Storage Architecture (Phase 5)

Saved projects are persisted server-side in SQLite (`node:sqlite` `DatabaseSync`) at `apps/web/.data/projects.db` (or `:memory:` during `NODE_ENV=test`).

## Schema (`projects` table)
- `id` (`TEXT PRIMARY KEY`): 8-character URL-safe random identifier
- `title` (`TEXT NOT NULL`): Project title (`1..80` chars)
- `visibility` (`TEXT NOT NULL`): `PUBLIC_READONLY` or `PRIVATE`
- `files_json` (`TEXT NOT NULL`): Serialized `Record<string, string>` file map
- `folders_json` (`TEXT NOT NULL`): Serialized `string[]` folder list
- `owner_token_hash` (`TEXT NOT NULL`): SHA-256 hash of the creator's `codeorbit_owner_token` HTTP-only cookie
- `version` (`INTEGER NOT NULL`): Incremented on every owner `PUT` update
- `created_at` / `updated_at` (`TEXT NOT NULL`): ISO-8601 timestamps

## Limits
- Max `40` files per project, max `100 KB` per file, max `512 KB` total project size.
