import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { AccountStatus, PlatformRole, PublicUser } from '@codeorbit/shared';
import { getPhase14Db } from '@/lib/phase14/db';

export const AUTH_SESSION_COOKIE = 'codeorbit_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RESET_TTL_MS = 1000 * 60 * 30; // 30 minutes
const AUTH_RATE_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const AUTH_MAX_ATTEMPTS = 25;

export class AuthError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface UserRow {
  id: string;
  email: string;
  normalized_email: string;
  name: string;
  password_hash: string;
  platform_role: PlatformRole;
  account_status: AccountStatus;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hexHash] = stored.split(':');
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const storedBuf = Buffer.from(hexHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashOpaqueToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    platformRole: row.platform_role,
    accountStatus: row.account_status,
    emailVerifiedAt: row.email_verified_at,
    createdAt: row.created_at,
  };
}

export function enforceRateLimit(key: string, maxAttempts = AUTH_MAX_ATTEMPTS): void {
  const db = getPhase14Db();
  const windowStart = Math.floor(Date.now() / AUTH_RATE_WINDOW_MS) * AUTH_RATE_WINDOW_MS;
  const existing = db
    .prepare(`SELECT attempts FROM auth_rate_limits WHERE key = ? AND window_start = ?`)
    .get(key, windowStart) as { attempts: number } | undefined;

  if (existing && existing.attempts >= maxAttempts) {
    throw new AuthError('RATE_LIMITED', 'Too many attempts. Please wait and try again.', 429);
  }

  db.prepare(
    `INSERT INTO auth_rate_limits (key, window_start, attempts) VALUES (?, ?, 1)
     ON CONFLICT(key, window_start) DO UPDATE SET attempts = attempts + 1`
  ).run(key, windowStart);
}

function createSessionForUser(userId: string): { rawToken: string; expiresAt: string } {
  const db = getPhase14Db();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashOpaqueToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  db.prepare(
    `INSERT INTO auth_sessions (id, user_id, token_hash, expires_at, created_at, last_seen_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    `sess_${crypto.randomBytes(8).toString('hex')}`,
    userId,
    tokenHash,
    expiresAt,
    now.toISOString(),
    now.toISOString()
  );

  return { rawToken, expiresAt };
}

export function attachSessionCookie(res: NextResponse, rawToken: string): NextResponse {
  res.cookies.set(AUTH_SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(AUTH_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}

export function registerUser(
  input: { name: string; email: string; password: string },
  rateKey = 'register:global'
): { user: PublicUser; rawSessionToken: string } {
  enforceRateLimit(rateKey);
  const db = getPhase14Db();
  const norm = normalizeEmail(input.email);

  const existing = db
    .prepare(`SELECT id FROM auth_users WHERE normalized_email = ?`)
    .get(norm) as { id: string } | undefined;

  if (existing) {
    throw new AuthError('EMAIL_TAKEN', 'An account with this email already exists.', 409);
  }

  const id = `usr_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();
  const passwordHash = hashPassword(input.password);

  // Public registration ALWAYS creates platformRole = 'USER'
  db.prepare(
    `INSERT INTO auth_users
     (id, email, normalized_email, name, password_hash, platform_role, account_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'USER', 'ACTIVE', ?, ?)`
  ).run(id, input.email.trim(), norm, input.name.trim(), passwordHash, now, now);

  const { rawToken } = createSessionForUser(id);
  const row = db.prepare(`SELECT * FROM auth_users WHERE id = ?`).get(id) as unknown as UserRow;
  return { user: toPublicUser(row), rawSessionToken: rawToken };
}

export function loginUser(
  input: { email: string; password: string },
  rateKey = 'login:global'
): { user: PublicUser; rawSessionToken: string } {
  enforceRateLimit(rateKey);
  const db = getPhase14Db();
  const norm = normalizeEmail(input.email);

  const row = db
    .prepare(`SELECT * FROM auth_users WHERE normalized_email = ?`)
    .get(norm) as unknown as UserRow | undefined;

  if (!row || !verifyPassword(input.password, row.password_hash)) {
    throw new AuthError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
  }

  if (row.account_status !== 'ACTIVE') {
    throw new AuthError('ACCOUNT_DISABLED', 'This account is disabled.', 403);
  }

  const { rawToken } = createSessionForUser(row.id);
  return { user: toPublicUser(row), rawSessionToken: rawToken };
}

export function getAuthenticatedUserFromToken(rawToken: string | undefined): PublicUser | null {
  if (!rawToken) return null;
  const db = getPhase14Db();
  const tokenHash = hashOpaqueToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.*, s.id AS session_id, s.expires_at AS session_expires_at
       FROM auth_sessions s
       JOIN auth_users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (UserRow & { session_id: string; session_expires_at: string }) | undefined;

  if (!row) return null;
  if (new Date(row.session_expires_at).getTime() <= Date.now()) {
    db.prepare(`DELETE FROM auth_sessions WHERE id = ?`).run(row.session_id);
    return null;
  }
  if (row.account_status !== 'ACTIVE') {
    return null;
  }

  return toPublicUser(row);
}

export function getAuthenticatedUserFromRequest(req: NextRequest): PublicUser | null {
  const rawToken = req.cookies.get(AUTH_SESSION_COOKIE)?.value;
  return getAuthenticatedUserFromToken(rawToken);
}

export function logoutSessionToken(rawToken: string | undefined): void {
  if (!rawToken) return;
  const db = getPhase14Db();
  db.prepare(`DELETE FROM auth_sessions WHERE token_hash = ?`).run(hashOpaqueToken(rawToken));
}

export function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): void {
  const db = getPhase14Db();
  const row = db.prepare(`SELECT * FROM auth_users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    throw new AuthError('INVALID_CREDENTIALS', 'Current password is incorrect.', 401);
  }

  const newHash = hashPassword(newPassword);
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(`UPDATE auth_users SET password_hash = ?, updated_at = ? WHERE id = ?`).run(
      newHash,
      now,
      userId
    );
    db.prepare(`DELETE FROM auth_sessions WHERE user_id = ?`).run(userId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function requestPasswordReset(email: string): { devResetToken?: string } {
  const db = getPhase14Db();
  const norm = normalizeEmail(email);
  const user = db
    .prepare(`SELECT id FROM auth_users WHERE normalized_email = ? AND account_status = 'ACTIVE'`)
    .get(norm) as { id: string } | undefined;

  if (!user) {
    // Generic response to avoid account enumeration
    return {};
  }

  const rawToken = crypto.randomBytes(24).toString('base64url');
  const tokenHash = hashOpaqueToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_TTL_MS).toISOString();

  db.prepare(
    `INSERT INTO auth_password_resets (id, user_id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    `rst_${crypto.randomBytes(8).toString('hex')}`,
    user.id,
    tokenHash,
    expiresAt,
    now.toISOString()
  );

  // Never expose raw reset tokens in production responses
  if (process.env.NODE_ENV !== 'production') {
    return { devResetToken: rawToken };
  }
  return {};
}

export function resetPasswordWithToken(rawToken: string, newPassword: string): void {
  const db = getPhase14Db();
  const tokenHash = hashOpaqueToken(rawToken);
  const row = db
    .prepare(`SELECT * FROM auth_password_resets WHERE token_hash = ?`)
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined;

  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
    throw new AuthError('INVALID_RESET_TOKEN', 'Password reset token is invalid or expired.', 400);
  }

  const now = new Date().toISOString();
  const newHash = hashPassword(newPassword);
  db.exec('BEGIN');
  try {
    db.prepare(`UPDATE auth_password_resets SET used_at = ? WHERE id = ?`).run(now, row.id);
    db.prepare(`UPDATE auth_users SET password_hash = ?, updated_at = ? WHERE id = ?`).run(
      newHash,
      now,
      row.user_id
    );
    db.prepare(`DELETE FROM auth_sessions WHERE user_id = ?`).run(row.user_id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function updateUserProfile(userId: string, name: string): PublicUser {
  const db = getPhase14Db();
  const now = new Date().toISOString();
  db.prepare(`UPDATE auth_users SET name = ?, updated_at = ? WHERE id = ?`).run(
    name.trim(),
    now,
    userId
  );
  const row = db.prepare(`SELECT * FROM auth_users WHERE id = ?`).get(userId) as unknown as UserRow;
  return toPublicUser(row);
}

export function setAccountStatusForAdmin(userId: string, status: AccountStatus): void {
  const db = getPhase14Db();
  const now = new Date().toISOString();
  db.prepare(`UPDATE auth_users SET account_status = ?, updated_at = ? WHERE id = ?`).run(
    status,
    now,
    userId
  );
  if (status === 'DISABLED') {
    db.prepare(`DELETE FROM auth_sessions WHERE user_id = ?`).run(userId);
  }
}

/**
 * Server/CLI-only bootstrap for SUPER_ADMIN. Never exposed via any public HTTP route.
 */
export function bootstrapSuperAdmin(input: { name: string; email: string; password: string }): PublicUser {
  const db = getPhase14Db();
  const norm = normalizeEmail(input.email);
  const existing = db
    .prepare(`SELECT id FROM auth_users WHERE normalized_email = ?`)
    .get(norm) as { id: string } | undefined;
  const now = new Date().toISOString();
  if (existing) {
    db.prepare(`UPDATE auth_users SET platform_role = 'SUPER_ADMIN', updated_at = ? WHERE id = ?`).run(
      now,
      existing.id
    );
    const row = db.prepare(`SELECT * FROM auth_users WHERE id = ?`).get(existing.id) as unknown as UserRow;
    return toPublicUser(row);
  }
  const id = `usr_${crypto.randomBytes(8).toString('hex')}`;
  db.prepare(
    `INSERT INTO auth_users
     (id, email, normalized_email, name, password_hash, platform_role, account_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'SUPER_ADMIN', 'ACTIVE', ?, ?)`
  ).run(id, input.email.trim(), norm, input.name.trim(), hashPassword(input.password), now, now);
  const row = db.prepare(`SELECT * FROM auth_users WHERE id = ?`).get(id) as unknown as UserRow;
  return toPublicUser(row);
}
