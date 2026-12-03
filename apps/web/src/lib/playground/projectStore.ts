import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  ProjectPayload,
  ProjectVisibility,
  SavedProject,
} from '@codeorbit/shared';

interface ProjectRow {
  id: string;
  title: string;
  visibility: string;
  files_json: string;
  folders_json: string;
  owner_token_hash: string;
  version: number;
  created_at: string;
  updated_at: string;
}

const globalForProjects = globalThis as unknown as {
  __codeorbitProjectsDb?: DatabaseSync;
};

function getProjectDb(): DatabaseSync {
  if (globalForProjects.__codeorbitProjectsDb) {
    return globalForProjects.__codeorbitProjectsDb;
  }

  let dbPath = ':memory:';
  if (process.env.NODE_ENV !== 'test') {
    const dataDir = path.join(process.cwd(), '.data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbPath = path.join(dataDir, 'projects.db');
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      visibility TEXT NOT NULL,
      files_json TEXT NOT NULL,
      folders_json TEXT NOT NULL,
      owner_token_hash TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  globalForProjects.__codeorbitProjectsDb = db;
  return db;
}

export function hashOwnerToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateProjectId(): string {
  return crypto.randomBytes(6).toString('base64url'); // 8-char URL-safe ID
}

function toSavedProject(row: ProjectRow, ownerTokenHash: string): SavedProject {
  return {
    id: row.id,
    title: row.title,
    visibility: row.visibility as ProjectVisibility,
    files: JSON.parse(row.files_json) as Record<string, string>,
    folders: JSON.parse(row.folders_json) as string[],
    version: row.version,
    isOwner: row.owner_token_hash === ownerTokenHash,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createProject(
  payload: ProjectPayload,
  ownerToken: string
): SavedProject {
  const db = getProjectDb();
  const id = generateProjectId();
  const now = new Date().toISOString();
  const tokenHash = hashOwnerToken(ownerToken);

  db.prepare(
    `INSERT INTO projects (id, title, visibility, files_json, folders_json, owner_token_hash, version, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
  ).run(
    id,
    payload.title,
    payload.visibility,
    JSON.stringify(payload.files),
    JSON.stringify(payload.folders ?? []),
    tokenHash,
    now,
    now
  );

  return {
    id,
    title: payload.title,
    visibility: payload.visibility,
    files: payload.files,
    folders: payload.folders ?? [],
    version: 1,
    isOwner: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function getProjectById(
  id: string,
  ownerToken: string
): { status: 'OK'; project: SavedProject } | { status: 'NOT_FOUND' } | { status: 'FORBIDDEN' } {
  const db = getProjectDb();
  const row = db
    .prepare(`SELECT * FROM projects WHERE id = ?`)
    .get(id) as ProjectRow | undefined;

  if (!row) return { status: 'NOT_FOUND' };

  const tokenHash = hashOwnerToken(ownerToken);
  const isOwner = row.owner_token_hash === tokenHash;

  if (row.visibility === 'PRIVATE' && !isOwner) {
    return { status: 'FORBIDDEN' };
  }

  return { status: 'OK', project: toSavedProject(row, tokenHash) };
}

export function updateProjectById(
  id: string,
  payload: ProjectPayload,
  ownerToken: string
): { status: 'OK'; project: SavedProject } | { status: 'NOT_FOUND' } | { status: 'FORBIDDEN' } {
  const db = getProjectDb();
  const existing = db
    .prepare(`SELECT * FROM projects WHERE id = ?`)
    .get(id) as ProjectRow | undefined;

  if (!existing) return { status: 'NOT_FOUND' };

  const tokenHash = hashOwnerToken(ownerToken);
  if (existing.owner_token_hash !== tokenHash) {
    return { status: 'FORBIDDEN' };
  }

  const now = new Date().toISOString();
  const nextVersion = existing.version + 1;

  db.prepare(
    `UPDATE projects
     SET title = ?, visibility = ?, files_json = ?, folders_json = ?, version = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    payload.title,
    payload.visibility,
    JSON.stringify(payload.files),
    JSON.stringify(payload.folders ?? []),
    nextVersion,
    now,
    id
  );

  return {
    status: 'OK',
    project: {
      id,
      title: payload.title,
      visibility: payload.visibility,
      files: payload.files,
      folders: payload.folders ?? [],
      version: nextVersion,
      isOwner: true,
      createdAt: existing.created_at,
      updatedAt: now,
    },
  };
}

export function deleteProjectById(
  id: string,
  ownerToken: string
): 'OK' | 'NOT_FOUND' | 'FORBIDDEN' {
  const db = getProjectDb();
  const existing = db
    .prepare(`SELECT owner_token_hash FROM projects WHERE id = ?`)
    .get(id) as { owner_token_hash: string } | undefined;

  if (!existing) return 'NOT_FOUND';
  if (existing.owner_token_hash !== hashOwnerToken(ownerToken)) {
    return 'FORBIDDEN';
  }

  db.prepare(`DELETE FROM projects WHERE id = ?`).run(id);
  return 'OK';
}
