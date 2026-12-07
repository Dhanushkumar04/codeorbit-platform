import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let dbInstance: DatabaseSync | null = null;
let initializedPath: string | null = null;

function resolveDbPath(): string {
  if (process.env.CODEORBIT_PHASE14_DB_PATH) {
    return process.env.CODEORBIT_PHASE14_DB_PATH;
  }
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return path.join(process.cwd(), '.tmp', 'phase14-test.db');
  }
  return path.join(process.cwd(), 'data', 'phase14.db');
}

const MIGRATIONS: Array<{ version: number; name: string; sql: string }> = [
  {
    version: 1,
    name: 'initial_phase14_auth_and_multitenant_schema',
    sql: `
      CREATE TABLE IF NOT EXISTS auth_users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        normalized_email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        platform_role TEXT NOT NULL DEFAULT 'USER',
        account_status TEXT NOT NULL DEFAULT 'ACTIVE',
        email_verified_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_auth_users_norm_email ON auth_users(normalized_email);

      CREATE TABLE IF NOT EXISTS auth_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        last_seen_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_auth_sessions_token ON auth_sessions(token_hash);
      CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);

      CREATE TABLE IF NOT EXISTS auth_password_resets (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at TEXT NOT NULL,
        used_at TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS auth_rate_limits (
        key TEXT NOT NULL,
        window_start INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 1,
        PRIMARY KEY (key, window_start)
      );

      CREATE TABLE IF NOT EXISTS organizations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        ai_tutor_enabled INTEGER NOT NULL DEFAULT 1,
        ai_lab_enabled INTEGER NOT NULL DEFAULT 1,
        sensai_enabled INTEGER NOT NULL DEFAULT 1,
        created_by_user_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (created_by_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_orgs_slug ON organizations(slug);

      CREATE TABLE IF NOT EXISTS organization_memberships (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        role TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        joined_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(organization_id, user_id),
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_org_members_org_user ON organization_memberships(organization_id, user_id);
      CREATE INDEX IF NOT EXISTS idx_org_members_user ON organization_memberships(user_id);

      CREATE TABLE IF NOT EXISTS invitations (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        invited_email TEXT NOT NULL,
        role TEXT NOT NULL,
        invitation_token_hash TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'PENDING',
        expires_at TEXT NOT NULL,
        invited_by_user_id TEXT NOT NULL,
        accepted_by_user_id TEXT,
        accepted_at TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (invited_by_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_invitations_org ON invitations(organization_id, invited_email);

      CREATE TABLE IF NOT EXISTS classrooms (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        educator_user_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        join_code_hash TEXT UNIQUE,
        join_code_expires_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (educator_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_classrooms_org ON classrooms(organization_id, status);

      CREATE TABLE IF NOT EXISTS classroom_memberships (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        classroom_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        classroom_role TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        joined_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(classroom_id, user_id),
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_class_members_org_class ON classroom_memberships(organization_id, classroom_id);

      CREATE TABLE IF NOT EXISTS assignments (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        classroom_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        assignment_type TEXT NOT NULL,
        resource_type TEXT,
        resource_id TEXT,
        custom_instructions TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'DRAFT',
        maximum_score INTEGER NOT NULL DEFAULT 100,
        due_at TEXT,
        due_timezone TEXT NOT NULL DEFAULT 'UTC',
        allow_late_submissions INTEGER NOT NULL DEFAULT 1,
        allow_resubmissions INTEGER NOT NULL DEFAULT 1,
        created_by_user_id TEXT NOT NULL,
        published_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_assignments_org_class ON assignments(organization_id, classroom_id, status);

      CREATE TABLE IF NOT EXISTS assignment_submissions (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        assignment_id TEXT NOT NULL,
        classroom_id TEXT NOT NULL,
        student_user_id TEXT NOT NULL,
        submission_type TEXT NOT NULL,
        submission_payload TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'SUBMITTED',
        score REAL,
        maximum_score INTEGER NOT NULL DEFAULT 100,
        feedback TEXT,
        graded_by_user_id TEXT,
        graded_at TEXT,
        submitted_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
        FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
        FOREIGN KEY (student_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_submissions_org_assign ON assignment_submissions(organization_id, assignment_id, student_user_id);

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        organization_id TEXT,
        actor_user_id TEXT NOT NULL,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id TEXT NOT NULL,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL,
        FOREIGN KEY (actor_user_id) REFERENCES auth_users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_audit_org_date ON audit_logs(organization_id, created_at DESC);
    `,
  },
];

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = db
    .prepare(`SELECT version FROM schema_migrations`)
    .all() as Array<{ version: number }>;
  const applied = new Set(appliedRows.map((r) => r.version));

  for (const m of MIGRATIONS) {
    if (applied.has(m.version)) continue;
    db.exec('BEGIN');
    try {
      db.exec(m.sql);
      db.prepare(`INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)`).run(
        m.version,
        m.name,
        new Date().toISOString()
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

export function getPhase14Db(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (dbInstance && initializedPath === targetPath) {
    return dbInstance;
  }
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  dbInstance = new DatabaseSync(targetPath);
  initializedPath = targetPath;
  runMigrations(dbInstance);
  return dbInstance;
}

export function resetPhase14DbForTests(): void {
  const db = getPhase14Db();
  db.exec(`
    DELETE FROM audit_logs;
    DELETE FROM assignment_submissions;
    DELETE FROM assignments;
    DELETE FROM classroom_memberships;
    DELETE FROM classrooms;
    DELETE FROM invitations;
    DELETE FROM organization_memberships;
    DELETE FROM organizations;
    DELETE FROM auth_rate_limits;
    DELETE FROM auth_password_resets;
    DELETE FROM auth_sessions;
    DELETE FROM auth_users;
  `);
}
