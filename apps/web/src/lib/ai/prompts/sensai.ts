import { SensaiLearnerSummary, SkillScoreRecord } from '@codeorbit/shared';

export const SENSAI_PROMPT_VERSION = '1.0.0';

export function buildSensaiInsightPrompt(
  summary: SensaiLearnerSummary,
  skills: SkillScoreRecord[]
): string {
  const topSkills = skills
    .filter((s) => s.evidenceCount > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((s) => `${s.name} (${s.status}, ${s.score}/100)`)
    .join(', ');

  const focusSkills = skills
    .filter((s) => s.status === 'NOT_STARTED' || s.score < 60)
    .slice(0, 4)
    .map((s) => `${s.name} (${s.status}, ${s.score}/100)`)
    .join(', ');

  return [
    `You are SensAI (prompt v${SENSAI_PROMPT_VERSION}), CodeOrbit's personalized learning advisor.`,
    'Summarize the learner’s verified progress metrics clearly and encouragingly in 3–4 sentences.',
    'Do NOT invent any activity, scores, or completions beyond the verified metrics below.',
    `Verified Summary: ${JSON.stringify(summary)}`,
    `Strongest Skills: ${topSkills || 'None recorded yet'}`,
    `Focus Areas: ${focusSkills || 'Continue advancing current skills'}`,
  ].join('\n\n');
}
