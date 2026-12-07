import crypto from 'node:crypto';
import { z } from 'zod';
import {
  AiProviderError,
  generateWithFallback,
  parseStructuredJsonResponse,
} from '@codeorbit/ai';
import {
  AiLabAction,
  AiLabActionResult,
  AiLabSessionRecord,
} from '@codeorbit/shared';
import { checkAiFeatureAccess, recordAiUsageEvent } from '@/lib/ai/guard';
import { buildAiLabSystemInstruction } from '@/lib/ai/prompts/aiLab';
import { getPhase13Db } from '@/lib/phase13/db';

const AiLabJsonSchema = z.object({
  explanation: z.string().min(1),
  proposedCode: z.string().nullable(),
});

interface SessionRow {
  id: string;
  owner_token: string;
  title: string;
  language: string;
  source_code: string;
  last_action: AiLabAction | null;
  provider: string | null;
  model: string | null;
  created_at: string;
  updated_at: string;
}

function mapSession(row: SessionRow): AiLabSessionRecord {
  return {
    id: row.id,
    title: row.title,
    language: row.language,
    sourceCode: row.source_code,
    lastAction: row.last_action,
    provider: row.provider,
    model: row.model,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listAiLabSessions(ownerToken: string): AiLabSessionRecord[] {
  const db = getPhase13Db();
  const rows = db
    .prepare(`SELECT * FROM ai_lab_sessions WHERE owner_token = ? ORDER BY updated_at DESC LIMIT 50`)
    .all(ownerToken) as unknown as SessionRow[];
  return rows.map(mapSession);
}

export function createAiLabSession(
  ownerToken: string,
  input: { title: string; language: string; sourceCode: string }
): AiLabSessionRecord {
  const db = getPhase13Db();
  const id = `lab_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO ai_lab_sessions (id, owner_token, title, language, source_code, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, ownerToken, input.title, input.language, input.sourceCode, now, now);

  return {
    id,
    title: input.title,
    language: input.language,
    sourceCode: input.sourceCode,
    lastAction: null,
    provider: null,
    model: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function getAiLabSession(
  ownerToken: string,
  sessionId: string
): { status: 'OK'; session: AiLabSessionRecord } | { status: 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM ai_lab_sessions WHERE id = ?`)
    .get(sessionId) as SessionRow | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };
  return { status: 'OK', session: mapSession(row) };
}

export function updateAiLabSession(
  ownerToken: string,
  sessionId: string,
  input: { title?: string; language?: string; sourceCode?: string }
): { status: 'OK'; session: AiLabSessionRecord } | { status: 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM ai_lab_sessions WHERE id = ?`)
    .get(sessionId) as SessionRow | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };

  const now = new Date().toISOString();
  const nextTitle = input.title ?? row.title;
  const nextLang = input.language ?? row.language;
  const nextCode = input.sourceCode ?? row.source_code;

  db.prepare(
    `UPDATE ai_lab_sessions SET title = ?, language = ?, source_code = ?, updated_at = ? WHERE id = ?`
  ).run(nextTitle, nextLang, nextCode, now, sessionId);

  return {
    status: 'OK',
    session: mapSession({ ...row, title: nextTitle, language: nextLang, source_code: nextCode, updated_at: now }),
  };
}

export function deleteAiLabSession(
  ownerToken: string,
  sessionId: string
): { status: 'OK' | 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT owner_token FROM ai_lab_sessions WHERE id = ?`)
    .get(sessionId) as { owner_token: string } | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };

  db.prepare(`DELETE FROM ai_lab_sessions WHERE id = ?`).run(sessionId);
  return { status: 'OK' };
}

export async function runAiLabAction(
  ownerToken: string,
  input: {
    sessionId?: string;
    action: AiLabAction;
    language: string;
    sourceCode: string;
    prompt?: string;
    compilerOutput?: string;
    targetLanguage?: string;
    explanationLevel?: 'beginner' | 'intermediate' | 'advanced';
  }
): Promise<AiLabActionResult> {
  checkAiFeatureAccess(ownerToken, 'ai_lab');

  if (input.sessionId) {
    const check = getAiLabSession(ownerToken, input.sessionId);
    if (check.status === 'NOT_FOUND') {
      throw new AiProviderError('AI_REQUEST_INVALID', 'AI Lab session not found.', { statusCode: 404 });
    }
    if (check.status === 'FORBIDDEN') {
      throw new AiProviderError('AI_REQUEST_INVALID', 'Access denied for this AI Lab session.', { statusCode: 403 });
    }
  }

  const systemInstruction = buildAiLabSystemInstruction({
    action: input.action,
    language: input.language,
    targetLanguage: input.targetLanguage,
    explanationLevel: input.explanationLevel,
  });

  const userContent = [
    input.prompt ? `User Request: ${input.prompt}` : null,
    `Source Code (${input.language}):\n\`\`\`${input.language}\n${input.sourceCode}\n\`\`\``,
    input.compilerOutput ? `Compiler/Runtime Output:\n\`\`\`\n${input.compilerOutput}\n\`\`\`` : null,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const res = await generateWithFallback({
      systemInstruction,
      messages: [{ role: 'user', content: userContent }],
      responseMimeType: 'application/json',
    });

    const parsed = parseStructuredJsonResponse(res.text, AiLabJsonSchema);

    recordAiUsageEvent({
      ownerToken,
      feature: 'ai_lab',
      provider: res.provider,
      model: res.model,
      inputTokens: res.usage?.inputTokens,
      outputTokens: res.usage?.outputTokens,
      status: 'SUCCESS',
    });

    if (input.sessionId) {
      const db = getPhase13Db();
      db.prepare(
        `INSERT INTO ai_lab_action_history
         (id, session_id, owner_token, action, prompt, explanation, proposed_code, provider, model, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        `lhist_${crypto.randomBytes(8).toString('hex')}`,
        input.sessionId,
        ownerToken,
        input.action,
        input.prompt ?? null,
        parsed.explanation,
        parsed.proposedCode,
        res.provider,
        res.model,
        new Date().toISOString()
      );
      db.prepare(
        `UPDATE ai_lab_sessions SET last_action = ?, provider = ?, model = ?, updated_at = ? WHERE id = ?`
      ).run(input.action, res.provider, res.model, new Date().toISOString(), input.sessionId);
    }

    return {
      action: input.action,
      explanation: parsed.explanation,
      proposedCode: parsed.proposedCode,
      targetLanguage: input.targetLanguage,
      provider: res.provider,
      model: res.model,
      hasDiff: Boolean(parsed.proposedCode && parsed.proposedCode !== input.sourceCode),
    };
  } catch (err) {
    recordAiUsageEvent({ ownerToken, feature: 'ai_lab', status: 'ERROR' });
    throw err;
  }
}
