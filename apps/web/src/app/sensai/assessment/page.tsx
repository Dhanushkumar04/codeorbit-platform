'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SensaiAssessmentQuestionPublic, SensaiAssessmentResult } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function SensaiAssessmentPage() {
  const [language, setLanguage] = useState('python');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [goal, setGoal] = useState('Python Developer');
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SensaiAssessmentQuestionPublic[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SensaiAssessmentResult | null>(null);

  async function handleStart() {
    const res = await fetch('/api/sensai/assessment/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, experienceLevel, goal, weeklyHours: 5 }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        assessmentId: string;
        questions: SensaiAssessmentQuestionPublic[];
      };
      setAssessmentId(data.assessmentId);
      setQuestions(data.questions);
      setResult(null);
      setAnswers({});
    }
  }

  async function handleSubmit() {
    if (!assessmentId) return;
    const res = await fetch('/api/sensai/assessment/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assessmentId, answers }),
    });
    if (res.ok) {
      const data = (await res.json()) as { result: SensaiAssessmentResult };
      setResult(data.result);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">SensAI Skill Assessment</h1>
          <Link href="/sensai" className="text-xs font-semibold text-indigo-500 hover:underline">
            ← Back to SensAI
          </Link>
        </div>

        {!assessmentId && !result && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-xs font-semibold space-y-1">
                <span>Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="sql">SQL</option>
                </select>
              </label>
              <label className="text-xs font-semibold space-y-1">
                <span>Experience</span>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
              <label className="text-xs font-semibold space-y-1">
                <span>Goal</span>
                <input
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={handleStart}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Start Assessment
            </button>
          </div>
        )}

        {assessmentId && !result && (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
              >
                <p className="text-sm font-bold">
                  {idx + 1}. {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => (
                    <label key={optIdx} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === optIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Submit Assessment
            </button>
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-6 space-y-4">
            <h2 className="text-xl font-extrabold">
              Score: {result.overallScore}% ({result.estimatedLevel.replace('_', ' ')})
            </h2>
            <p className="text-xs text-slate-500">{result.disclaimer}</p>
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <p className="font-bold text-emerald-600">Strengths</p>
                <p>{result.strengths.join(', ') || 'None yet'}</p>
              </div>
              <div>
                <p className="font-bold text-amber-600">Focus Areas</p>
                <p>{result.weaknesses.join(', ') || 'None'}</p>
              </div>
            </div>
            <Link
              href="/sensai"
              className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Return to SensAI Profile
            </Link>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
