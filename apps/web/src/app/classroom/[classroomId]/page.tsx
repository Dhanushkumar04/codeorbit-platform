'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ASSIGNMENT_TYPES,
  AssignmentRecord,
  AssignmentType,
  ClassroomMemberRecord,
  ClassroomRecord,
  InstitutionalSubmissionRecord,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function ClassroomDetailPage() {
  const params = useParams<{ classroomId: string }>();
  const router = useRouter();
  const classroomId = params.classroomId;

  const [classroom, setClassroom] = useState<ClassroomRecord | null>(null);
  const [roster, setRoster] = useState<ClassroomMemberRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [submissionsByAsg, setSubmissionsByAsg] = useState<Record<string, InstitutionalSubmissionRecord[]>>({});
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgType, setAsgType] = useState<AssignmentType>('CUSTOM');
  const [asgInstructions, setAsgInstructions] = useState('');
  const [subPayload, setSubPayload] = useState<Record<string, string>>({});
  const [gradeScore, setGradeScore] = useState<Record<string, string>>({});
  const [gradeFeedback, setGradeFeedback] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const res = await fetch(`/api/classrooms/${encodeURIComponent(classroomId)}`);
    if (res.status === 401) {
      router.push('/auth/login');
      return;
    }
    if (!res.ok) {
      setError('Unable to load classroom or access denied.');
      return;
    }
    const d = (await res.json()) as { classroom: ClassroomRecord };
    setClassroom(d.classroom);

    const [rRes, aRes] = await Promise.all([
      fetch(`/api/classrooms/${encodeURIComponent(classroomId)}/roster`),
      fetch(`/api/classrooms/${encodeURIComponent(classroomId)}/assignments`),
    ]);
    if (rRes.ok) {
      const rd = (await rRes.json()) as { roster: ClassroomMemberRecord[] };
      setRoster(rd.roster ?? []);
    }
    if (aRes.ok) {
      const ad = (await aRes.json()) as { assignments: AssignmentRecord[] };
      const list = ad.assignments ?? [];
      setAssignments(list);
      for (const a of list) {
        const sRes = await fetch(`/api/assignments/${encodeURIComponent(a.id)}/submissions`);
        if (sRes.ok) {
          const sd = (await sRes.json()) as { submissions: InstitutionalSubmissionRecord[] };
          setSubmissionsByAsg((prev) => ({ ...prev, [a.id]: sd.submissions ?? [] }));
        }
      }
    }
  }, [classroomId, router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleRotateJoinCode() {
    const res = await fetch(`/api/classrooms/${encodeURIComponent(classroomId)}/join-code`, {
      method: 'POST',
    });
    if (res.ok) {
      const d = (await res.json()) as { joinCode: string };
      setJoinCode(d.joinCode);
    }
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/classrooms/${encodeURIComponent(classroomId)}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: asgTitle,
        assignmentType: asgType,
        customInstructions: asgInstructions,
      }),
    });
    if (res.ok) {
      setAsgTitle('');
      setAsgInstructions('');
      await loadAll();
    }
  }

  async function handlePublishAssignment(assignmentId: string) {
    await fetch(`/api/assignments/${encodeURIComponent(assignmentId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'PUBLISHED' }),
    });
    await loadAll();
  }

  async function handleSubmitWork(assignmentId: string) {
    const payload = subPayload[assignmentId]?.trim();
    if (!payload) return;
    await fetch(`/api/assignments/${encodeURIComponent(assignmentId)}/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionType: 'TEXT', submissionPayload: payload }),
    });
    setSubPayload((prev) => ({ ...prev, [assignmentId]: '' }));
    await loadAll();
  }

  async function handleGrade(submissionId: string) {
    const score = Number(gradeScore[submissionId] ?? 100);
    const feedback = gradeFeedback[submissionId] ?? '';
    await fetch(`/api/submissions/${encodeURIComponent(submissionId)}/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score, feedback, status: 'GRADED' }),
    });
    await loadAll();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 min-w-0 mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold">{classroom?.name ?? 'Classroom'}</h1>
            <p className="text-xs text-slate-500">
              Educator: {classroom?.educatorName ?? ''} · {roster.length} active member(s)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRotateJoinCode}
              className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold"
            >
              Generate Join Code
            </button>
            <a
              href={`/api/classrooms/${encodeURIComponent(classroomId)}/export`}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
            >
              Export Grades CSV
            </a>
            <Link href="/institutions" className="text-xs font-semibold text-indigo-500 self-center">
              ← Institutions
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
            {error}
          </div>
        )}

        {joinCode && (
          <div className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 p-3 text-xs">
            Classroom Join Code: <code className="font-bold">{joinCode}</code>
          </div>
        )}

        {/* Create Assignment */}
        <form
          onSubmit={handleCreateAssignment}
          className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
        >
          <h2 className="font-bold text-base">Create Assignment</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Assignment Title"
              value={asgTitle}
              onChange={(e) => setAsgTitle(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <select
              value={asgType}
              onChange={(e) => setAsgType(e.target.value as AssignmentType)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            >
              {ASSIGNMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Instructions..."
            value={asgInstructions}
            onChange={(e) => setAsgInstructions(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Save Draft Assignment
          </button>
        </form>

        {/* Assignments & Submissions */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Assignments ({assignments.length})</h2>
          {assignments.map((a) => (
            <div
              key={a.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-indigo-500">
                    {a.assignmentType} · {a.status} · Max {a.maximumScore} pts
                  </span>
                  <h3 className="font-bold text-base">{a.title}</h3>
                  {a.customInstructions && (
                    <p className="text-xs text-slate-500 mt-1">{a.customInstructions}</p>
                  )}
                </div>
                {a.status === 'DRAFT' && (
                  <button
                    type="button"
                    onClick={() => handlePublishAssignment(a.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Publish Assignment
                  </button>
                )}
              </div>

              {a.status === 'PUBLISHED' && (
                <div className="flex flex-wrap gap-2">
                  <input
                    placeholder="Submit your work / solution summary..."
                    value={subPayload[a.id] ?? ''}
                    onChange={(e) =>
                      setSubPayload((prev) => ({ ...prev, [a.id]: e.target.value }))
                    }
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSubmitWork(a.id)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Submit
                  </button>
                </div>
              )}

              {(submissionsByAsg[a.id] ?? []).length > 0 && (
                <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                  <p className="text-xs font-bold uppercase text-slate-500">Submissions</p>
                  {(submissionsByAsg[a.id] ?? []).map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>
                          <strong>{sub.studentName}</strong> (v{sub.version}) — {sub.status}
                          {sub.score !== null ? ` · ${sub.score}/${sub.maximumScore}` : ''}
                        </span>
                        <span className="text-slate-500">
                          {new Date(sub.submittedAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300">{sub.submissionPayload}</p>
                      {sub.feedback && (
                        <p className="text-emerald-600 dark:text-emerald-400">
                          Feedback: {sub.feedback}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="number"
                          placeholder="Score"
                          value={gradeScore[sub.id] ?? ''}
                          onChange={(e) =>
                            setGradeScore((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          className="w-24 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-1"
                        />
                        <input
                          placeholder="Feedback..."
                          value={gradeFeedback[sub.id] ?? ''}
                          onChange={(e) =>
                            setGradeFeedback((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          className="flex-1 min-w-[160px] rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleGrade(sub.id)}
                          className="rounded bg-emerald-600 px-3 py-1 text-white font-semibold"
                        >
                          Grade
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
