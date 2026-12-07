import crypto from 'node:crypto';
import {
  AiMessage,
  AiProviderError,
  generateWithFallback,
  streamWithFallback,
} from '@codeorbit/ai';
import {
  AiContextAttachment,
  AiConversationSummary,
  AiMessageRecord,
  TutorMode,
} from '@codeorbit/shared';
import { checkAiFeatureAccess, recordAiUsageEvent } from '@/lib/ai/guard';
import { buildTutorSystemInstruction } from '@/lib/ai/prompts/tutor';
import { getPhase13Db } from '@/lib/phase13/db';

const MAX_CONTEXT_MESSAGES = 12;

interface ConversationRow {
  id: string;
  owner_token: string;
  title: string;
  mode: TutorMode;
  provider: string | null;
  model: string | null;
  context_title: string | null;
  created_at: string;
  updated_at: string;
}

interface MessageRow {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  context_metadata_json: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  created_at: string;
}

function mapConversation(row: ConversationRow, messageCount = 0): AiConversationSummary {
  return {
    id: row.id,
    title: row.title,
    mode: row.mode,
    provider: row.provider,
    model: row.model,
    contextTitle: row.context_title,
    messageCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMessage(row: MessageRow): AiMessageRecord {
  let contextMetadata: AiContextAttachment | null = null;
  if (row.context_metadata_json) {
    try {
      contextMetadata = JSON.parse(row.context_metadata_json) as AiContextAttachment;
    } catch {
      contextMetadata = null;
    }
  }
  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    contextMetadata,
    inputTokens: row.input_tokens,
    outputTokens: row.output_tokens,
    createdAt: row.created_at,
  };
}

export function listConversations(
  ownerToken: string,
  options?: { search?: string; limit?: number; offset?: number }
): AiConversationSummary[] {
  const db = getPhase13Db();
  const limit = Math.min(Math.max(options?.limit ?? 30, 1), 100);
  const offset = Math.max(options?.offset ?? 0, 0);
  const search = options?.search?.trim();

  const rows = search
    ? (db
        .prepare(
          `SELECT c.*, (SELECT COUNT(*) FROM ai_messages m WHERE m.conversation_id = c.id) AS msg_count
           FROM ai_conversations c
           WHERE c.owner_token = ? AND (c.title LIKE ? OR c.context_title LIKE ?)
           ORDER BY c.updated_at DESC
           LIMIT ? OFFSET ?`
        )
        .all(ownerToken, `%${search}%`, `%${search}%`, limit, offset) as unknown as Array<
        ConversationRow & { msg_count: number }
      >)
    : (db
        .prepare(
          `SELECT c.*, (SELECT COUNT(*) FROM ai_messages m WHERE m.conversation_id = c.id) AS msg_count
           FROM ai_conversations c
           WHERE c.owner_token = ?
           ORDER BY c.updated_at DESC
           LIMIT ? OFFSET ?`
        )
        .all(ownerToken, limit, offset) as unknown as Array<ConversationRow & { msg_count: number }>);

  return rows.map((r) => mapConversation(r, r.msg_count));
}

export function createConversation(
  ownerToken: string,
  input: { title?: string; mode?: TutorMode; context?: AiContextAttachment }
): AiConversationSummary {
  const db = getPhase13Db();
  const now = new Date().toISOString();
  const id = `conv_${crypto.randomBytes(8).toString('hex')}`;
  const title = input.title?.trim() || (input.context ? `Help: ${input.context.title}` : 'New AI Tutor Chat');
  const mode: TutorMode = input.mode ?? 'concept';

  db.prepare(
    `INSERT INTO ai_conversations (id, owner_token, title, mode, context_title, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, ownerToken, title.slice(0, 120), mode, input.context?.title ?? null, now, now);

  return {
    id,
    title: title.slice(0, 120),
    mode,
    provider: null,
    model: null,
    contextTitle: input.context?.title ?? null,
    messageCount: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function getConversationWithMessages(
  ownerToken: string,
  conversationId: string,
  options?: { limit?: number; offset?: number }
): { status: 'OK'; conversation: AiConversationSummary; messages: AiMessageRecord[] } | { status: 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM ai_conversations WHERE id = ?`)
    .get(conversationId) as ConversationRow | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };

  const limit = Math.min(Math.max(options?.limit ?? 100, 1), 200);
  const offset = Math.max(options?.offset ?? 0, 0);

  const msgRows = db
    .prepare(
      `SELECT * FROM ai_messages
       WHERE conversation_id = ?
       ORDER BY created_at ASC
       LIMIT ? OFFSET ?`
    )
    .all(conversationId, limit, offset) as unknown as MessageRow[];

  return {
    status: 'OK',
    conversation: mapConversation(row, msgRows.length),
    messages: msgRows.map(mapMessage),
  };
}

export function updateConversation(
  ownerToken: string,
  conversationId: string,
  input: { title?: string; mode?: TutorMode }
): { status: 'OK'; conversation: AiConversationSummary } | { status: 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM ai_conversations WHERE id = ?`)
    .get(conversationId) as ConversationRow | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };

  const now = new Date().toISOString();
  const nextTitle = input.title?.trim() || row.title;
  const nextMode = input.mode ?? row.mode;

  db.prepare(`UPDATE ai_conversations SET title = ?, mode = ?, updated_at = ? WHERE id = ?`).run(
    nextTitle,
    nextMode,
    now,
    conversationId
  );

  const countRow = db
    .prepare(`SELECT COUNT(*) AS cnt FROM ai_messages WHERE conversation_id = ?`)
    .get(conversationId) as { cnt: number };

  return {
    status: 'OK',
    conversation: mapConversation({ ...row, title: nextTitle, mode: nextMode, updated_at: now }, countRow.cnt),
  };
}

export function deleteConversation(
  ownerToken: string,
  conversationId: string
): { status: 'OK' | 'NOT_FOUND' | 'FORBIDDEN' } {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT owner_token FROM ai_conversations WHERE id = ?`)
    .get(conversationId) as { owner_token: string } | undefined;

  if (!row) return { status: 'NOT_FOUND' };
  if (row.owner_token !== ownerToken) return { status: 'FORBIDDEN' };

  db.prepare(`DELETE FROM ai_conversations WHERE id = ?`).run(conversationId);
  return { status: 'OK' };
}

function buildContextWindowMessages(conversationId: string): AiMessage[] {
  const db = getPhase13Db();
  const rows = db
    .prepare(
      `SELECT role, content FROM ai_messages
       WHERE conversation_id = ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(conversationId, MAX_CONTEXT_MESSAGES) as Array<{ role: 'user' | 'assistant'; content: string }>;

  return rows.reverse().map((r) => ({ role: r.role, content: r.content }));
}

function insertMessage(params: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  context?: AiContextAttachment | null;
  inputTokens?: number | null;
  outputTokens?: number | null;
}): AiMessageRecord {
  const db = getPhase13Db();
  const id = `msg_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO ai_messages
     (id, conversation_id, role, content, context_metadata_json, input_tokens, output_tokens, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    params.conversationId,
    params.role,
    params.content,
    params.context ? JSON.stringify(params.context) : null,
    params.inputTokens ?? null,
    params.outputTokens ?? null,
    now
  );

  return {
    id,
    conversationId: params.conversationId,
    role: params.role,
    content: params.content,
    contextMetadata: params.context ?? null,
    inputTokens: params.inputTokens ?? null,
    outputTokens: params.outputTokens ?? null,
    createdAt: now,
  };
}

export async function sendTutorChat(
  ownerToken: string,
  input: {
    conversationId?: string;
    message: string;
    mode: TutorMode;
    context?: AiContextAttachment;
  }
): Promise<{
  conversation: AiConversationSummary;
  userMessage: AiMessageRecord;
  assistantMessage: AiMessageRecord;
}> {
  checkAiFeatureAccess(ownerToken, 'ai_tutor');

  const db = getPhase13Db();
  let convId = input.conversationId;

  if (convId) {
    const existing = db
      .prepare(`SELECT * FROM ai_conversations WHERE id = ?`)
      .get(convId) as ConversationRow | undefined;
    if (!existing) {
      throw new AiProviderError('AI_REQUEST_INVALID', 'Conversation not found.', { statusCode: 404 });
    }
    if (existing.owner_token !== ownerToken) {
      throw new AiProviderError('AI_REQUEST_INVALID', 'Access denied for this conversation.', { statusCode: 403 });
    }
  } else {
    const created = createConversation(ownerToken, {
      title: input.message.slice(0, 60),
      mode: input.mode,
      context: input.context,
    });
    convId = created.id;
  }

  const userMessage = insertMessage({
    conversationId: convId,
    role: 'user',
    content: input.message,
    context: input.context ?? null,
  });

  const windowMessages = buildContextWindowMessages(convId);
  const systemInstruction = buildTutorSystemInstruction(input.mode, input.context);

  try {
    const aiResponse = await generateWithFallback({
      systemInstruction,
      messages: windowMessages,
    });

    const assistantMessage = insertMessage({
      conversationId: convId,
      role: 'assistant',
      content: aiResponse.text,
      inputTokens: aiResponse.usage?.inputTokens ?? null,
      outputTokens: aiResponse.usage?.outputTokens ?? null,
    });

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE ai_conversations SET mode = ?, provider = ?, model = ?, updated_at = ? WHERE id = ?`
    ).run(input.mode, aiResponse.provider, aiResponse.model, now, convId);

    recordAiUsageEvent({
      ownerToken,
      feature: 'ai_tutor',
      provider: aiResponse.provider,
      model: aiResponse.model,
      inputTokens: aiResponse.usage?.inputTokens,
      outputTokens: aiResponse.usage?.outputTokens,
      status: 'SUCCESS',
    });

    const updated = getConversationWithMessages(ownerToken, convId);
    if (updated.status !== 'OK') {
      throw new AiProviderError('AI_PROVIDER_ERROR', 'Failed to reload conversation.');
    }

    return {
      conversation: updated.conversation,
      userMessage,
      assistantMessage,
    };
  } catch (err) {
    recordAiUsageEvent({
      ownerToken,
      feature: 'ai_tutor',
      status: 'ERROR',
    });
    throw err;
  }
}

export async function* streamTutorChat(
  ownerToken: string,
  input: {
    conversationId?: string;
    message: string;
    mode: TutorMode;
    context?: AiContextAttachment;
  },
  signal?: AbortSignal
): AsyncIterable<{
  type: 'meta' | 'delta' | 'done';
  conversationId: string;
  delta?: string;
  assistantMessage?: AiMessageRecord;
}> {
  checkAiFeatureAccess(ownerToken, 'ai_tutor');

  const db = getPhase13Db();
  let convId = input.conversationId;

  if (convId) {
    const existing = db
      .prepare(`SELECT * FROM ai_conversations WHERE id = ?`)
      .get(convId) as ConversationRow | undefined;
    if (!existing) {
      throw new AiProviderError('AI_REQUEST_INVALID', 'Conversation not found.', { statusCode: 404 });
    }
    if (existing.owner_token !== ownerToken) {
      throw new AiProviderError('AI_REQUEST_INVALID', 'Access denied for this conversation.', { statusCode: 403 });
    }
  } else {
    const created = createConversation(ownerToken, {
      title: input.message.slice(0, 60),
      mode: input.mode,
      context: input.context,
    });
    convId = created.id;
  }

  insertMessage({
    conversationId: convId,
    role: 'user',
    content: input.message,
    context: input.context ?? null,
  });

  yield { type: 'meta', conversationId: convId };

  const windowMessages = buildContextWindowMessages(convId);
  const systemInstruction = buildTutorSystemInstruction(input.mode, input.context);

  let fullText = '';
  let lastProvider = '';
  let lastModel = '';
  let inputTokens: number | null = null;
  let outputTokens: number | null = null;

  try {
    for await (const chunk of streamWithFallback({
      systemInstruction,
      messages: windowMessages,
      signal,
    })) {
      lastProvider = chunk.provider;
      lastModel = chunk.model;
      if (chunk.usage) {
        inputTokens = chunk.usage.inputTokens ?? inputTokens;
        outputTokens = chunk.usage.outputTokens ?? outputTokens;
      }
      if (chunk.delta) {
        fullText += chunk.delta;
        yield { type: 'delta', conversationId: convId, delta: chunk.delta };
      }
    }

    if (!fullText.trim()) {
      throw new AiProviderError('AI_INVALID_RESPONSE', 'AI provider returned an empty stream.');
    }

    const assistantMessage = insertMessage({
      conversationId: convId,
      role: 'assistant',
      content: fullText,
      inputTokens,
      outputTokens,
    });

    db.prepare(
      `UPDATE ai_conversations SET mode = ?, provider = ?, model = ?, updated_at = ? WHERE id = ?`
    ).run(input.mode, lastProvider || null, lastModel || null, new Date().toISOString(), convId);

    recordAiUsageEvent({
      ownerToken,
      feature: 'ai_tutor',
      provider: lastProvider || null,
      model: lastModel || null,
      inputTokens,
      outputTokens,
      status: 'SUCCESS',
    });

    yield { type: 'done', conversationId: convId, assistantMessage };
  } catch (err) {
    recordAiUsageEvent({ ownerToken, feature: 'ai_tutor', status: 'ERROR' });
    throw err;
  }
}

export async function regenerateLastTutorResponse(
  ownerToken: string,
  conversationId: string
): Promise<{ assistantMessage: AiMessageRecord }> {
  checkAiFeatureAccess(ownerToken, 'ai_tutor');
  const conv = getConversationWithMessages(ownerToken, conversationId);
  if (conv.status !== 'OK') {
    throw new AiProviderError(
      'AI_REQUEST_INVALID',
      conv.status === 'NOT_FOUND' ? 'Conversation not found.' : 'Access denied.',
      { statusCode: conv.status === 'NOT_FOUND' ? 404 : 403 }
    );
  }

  const db = getPhase13Db();
  const lastMsg = conv.messages[conv.messages.length - 1];
  if (lastMsg?.role === 'assistant') {
    db.prepare(`DELETE FROM ai_messages WHERE id = ?`).run(lastMsg.id);
  }

  const windowMessages = buildContextWindowMessages(conversationId);
  if (windowMessages.length === 0) {
    throw new AiProviderError('AI_REQUEST_INVALID', 'No user message to regenerate from.', { statusCode: 400 });
  }

  const systemInstruction = buildTutorSystemInstruction(conv.conversation.mode);
  const aiResponse = await generateWithFallback({
    systemInstruction,
    messages: windowMessages,
  });

  const assistantMessage = insertMessage({
    conversationId,
    role: 'assistant',
    content: aiResponse.text,
    inputTokens: aiResponse.usage?.inputTokens ?? null,
    outputTokens: aiResponse.usage?.outputTokens ?? null,
  });

  recordAiUsageEvent({
    ownerToken,
    feature: 'ai_tutor',
    provider: aiResponse.provider,
    model: aiResponse.model,
    inputTokens: aiResponse.usage?.inputTokens,
    outputTokens: aiResponse.usage?.outputTokens,
    status: 'SUCCESS',
  });

  return { assistantMessage };
}
