const BLOCKED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\bATTACH\b/i, reason: 'ATTACH DATABASE is not permitted in the sandbox.' },
  { pattern: /\bDETACH\b/i, reason: 'DETACH DATABASE is not permitted in the sandbox.' },
  { pattern: /\bPRAGMA\b/i, reason: 'PRAGMA statements are restricted in the sandbox.' },
  { pattern: /\bLOAD_EXTENSION\b/i, reason: 'Loading external SQLite extensions is forbidden.' },
  { pattern: /\bVACUUM\b/i, reason: 'VACUUM is not permitted in the sandbox.' },
  { pattern: /\b(randomblob|zeroblob)\s*\(/i, reason: 'Large blob allocation functions are blocked.' },
  {
    pattern: /\b(sqlite_master|sqlite_schema|sqlite_temp_master)\b/i,
    reason: 'Direct access to internal SQLite catalog tables is restricted; use the Database Explorer.',
  },
];

export function stripSqlComments(sql: string): string {
  return sql
    .replace(/--[^\r\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ');
}

export function validateSqlSafety(sql: string): { safe: boolean; reason?: string } {
  const cleaned = stripSqlComments(sql);
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.pattern.test(cleaned)) {
      return { safe: false, reason: rule.reason };
    }
  }
  return { safe: true };
}

/**
 * Splits a SQL script into individual statements while respecting single/double quotes and comments.
 */
export function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      current += ch;
      if (ch === '\n') inLineComment = false;
      continue;
    }

    if (inBlockComment) {
      current += ch;
      if (ch === '*' && next === '/') {
        current += next;
        i++;
        inBlockComment = false;
      }
      continue;
    }

    if (!inSingle && !inDouble) {
      if (ch === '-' && next === '-') {
        inLineComment = true;
        current += ch;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        current += ch;
        continue;
      }
    }

    if (ch === "'" && !inDouble) {
      if (inSingle && next === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingle = !inSingle;
      current += ch;
      continue;
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      current += ch;
      continue;
    }

    if (ch === ';' && !inSingle && !inDouble) {
      const trimmed = current.trim();
      if (trimmed.length > 0) {
        statements.push(trimmed);
      }
      current = '';
      continue;
    }

    current += ch;
  }

  const trailing = current.trim();
  if (trailing.length > 0) {
    statements.push(trailing);
  }

  return statements;
}
