import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  AiProviderError,
  createAiProvider,
  createCompatibleProvider,
  getPublicAiStatus,
  parseStructuredJsonResponse,
} from '@codeorbit/ai';
import { resetPhase13DbForTests } from '@/lib/phase13/db';
import {
  createConversation,
  deleteConversation,
  getConversationWithMessages,
  listConversations,
  sendTutorChat,
  updateConversation,
} from '@/lib/ai/tutorService';
import {
  computeDeterministicSkills,
  createRoadmap,
  getSensaiInsights,
  startSensaiAssessment,
  submitSensaiAssessment,
  updateRoadmapItem,
} from '@/lib/sensai/sensaiService';
import {
  createAiLabSession,
  getAiLabSession,
  runAiLabAction,
} from '@/lib/ai-lab/aiLabService';

describe('Phase 13 — AI Provider, AI Tutor, SensAI & AI Lab', () => {
  beforeEach(() => {
    resetPhase13DbForTests();
    vi.restoreAllMocks();
  });

  describe('AI Provider Infrastructure', () => {
    it('reports unconfigured when no API keys are present', () => {
      const status = getPublicAiStatus({});
      expect(status.configured).toBe(false);
      expect(status.provider).toBeNull();
      expect(() => createAiProvider({})).toThrowError(AiProviderError);
    });

    it('rejects invalid compatible provider base URLs', () => {
      expect(() =>
        createCompatibleProvider({ baseUrl: 'ftp://invalid.local', model: 'test' })
      ).toThrowError(AiProviderError);
    });

    it('parses fenced JSON and rejects malformed JSON', () => {
      const schema = z.object({ explanation: z.string(), proposedCode: z.string().nullable() });
      const parsed = parseStructuredJsonResponse(
        '```json\n{"explanation":"ok","proposedCode":null}\n```',
        schema
      );
      expect(parsed.explanation).toBe('ok');
      expect(() => parseStructuredJsonResponse('not json', schema)).toThrowError(AiProviderError);
    });
  });

  describe('AI Tutor Service & Owner Isolation', () => {
    it('creates, lists, updates, deletes conversations and enforces owner isolation', () => {
      const conv = createConversation('owner-a', { title: 'Python Loops', mode: 'beginner' });
      expect(listConversations('owner-a')).toHaveLength(1);
      expect(getConversationWithMessages('owner-b', conv.id).status).toBe('FORBIDDEN');

      const updated = updateConversation('owner-a', conv.id, { title: 'Python For Loops' });
      expect(updated.status).toBe('OK');
      expect(deleteConversation('owner-a', conv.id).status).toBe('OK');
      expect(listConversations('owner-a')).toHaveLength(0);
    });

    it('sends chat message with mocked Gemini provider and persists history', async () => {
      vi.stubEnv('AI_PROVIDER', 'gemini');
      vi.stubEnv('GEMINI_API_KEY', 'test-key-only');

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: 'A list comprehension builds lists concisely.' }] } }],
          usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 8, totalTokenCount: 20 },
        }),
      });
      vi.stubGlobal('fetch', fetchMock);

      const res = await sendTutorChat('owner-a', {
        message: 'Explain list comprehensions',
        mode: 'concept',
      });

      expect(res.assistantMessage.content).toContain('list comprehension');
      expect(res.conversation.messageCount).toBe(2);
    });
  });

  describe('SensAI Engine', () => {
    it('computes deterministic skills, scores assessments server-side, and versions roadmaps', async () => {
      const skills = computeDeterministicSkills('owner-a');
      expect(skills.length).toBeGreaterThanOrEqual(15);

      const started = startSensaiAssessment('owner-a', {
        language: 'python',
        experienceLevel: 'beginner',
        goal: 'Python Developer',
        weeklyHours: 5,
      });
      expect(started.questions.length).toBeGreaterThan(0);
      expect('correctIndex' in started.questions[0]).toBe(false);

      const result = submitSensaiAssessment('owner-a', started.assessmentId, {
        'sq-1': 2,
        'sq-2': 1,
      });
      expect(result.overallScore).toBeGreaterThan(0);
      expect(result.disclaimer).toContain('not an accredited examination');

      const rm1 = createRoadmap('owner-a', 'Python Developer');
      const rm2 = createRoadmap('owner-a', 'Python Developer');
      expect(rm1.version).toBe(1);
      expect(rm2.version).toBe(2);

      const toggled = updateRoadmapItem('owner-a', rm2.id, rm2.items[0].id, true);
      expect(toggled?.completedCount).toBe(1);

      const insights = await getSensaiInsights('owner-a');
      expect(insights.aiAvailable).toBe(false);
      expect(insights.deterministicSummary).toContain('XP');
    });
  });

  describe('AI Lab Service', () => {
    it('enforces session ownership and returns proposedCode diff without mutating stored code', async () => {
      const session = createAiLabSession('owner-a', {
        title: 'Test Lab',
        language: 'python',
        sourceCode: 'x = 1',
      });
      expect(getAiLabSession('owner-b', session.id).status).toBe('FORBIDDEN');

      vi.stubEnv('AI_PROVIDER', 'gemini');
      vi.stubEnv('GEMINI_API_KEY', 'test-key-only');
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        explanation: 'Refactored variable name.',
                        proposedCode: 'count = 1',
                      }),
                    },
                  ],
                },
              },
            ],
          }),
        })
      );

      const actionRes = await runAiLabAction('owner-a', {
        sessionId: session.id,
        action: 'refactor',
        language: 'python',
        sourceCode: 'x = 1',
      });

      expect(actionRes.hasDiff).toBe(true);
      expect(actionRes.proposedCode).toBe('count = 1');

      const reloaded = getAiLabSession('owner-a', session.id);
      expect(reloaded.status).toBe('OK');
      if (reloaded.status === 'OK') {
        expect(reloaded.session.sourceCode).toBe('x = 1');
      }
    });
  });
});
