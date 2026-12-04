'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Lock,
} from 'lucide-react';
import {
  CertificateEligibilityItem,
  CertificateRecord,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function CertificatesClient() {
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [eligibility, setEligibility] = useState<CertificateEligibilityItem[]>(
    []
  );
  const [recipientName, setRecipientName] = useState('');
  const [issuingKey, setIssuingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await fetch('/api/certificates');
      const data = (await res.json()) as {
        certificates?: CertificateRecord[];
        eligibility?: CertificateEligibilityItem[];
      };
      if (data.certificates) setCertificates(data.certificates);
      if (data.eligibility) setEligibility(data.eligibility);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleIssue = async (item: CertificateEligibilityItem) => {
    if (recipientName.trim().length < 2) {
      setError(
        'Please enter your preferred recipient display name (at least 2 characters).'
      );
      return;
    }

    const key = `${item.certificateType}:${item.targetId}`;
    setIssuingKey(key);
    setError(null);

    try {
      const res = await fetch('/api/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificateType: item.certificateType,
          targetId: item.targetId,
          recipientDisplayName: recipientName.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to issue certificate.');
      }
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to issue certificate.'
      );
    } finally {
      setIssuingKey(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 space-y-10">
        <section className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Verifiable Certificates
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Generate downloadable PDF certificates for completed courses,
            learning paths, guided projects, and passed assessments.
          </p>
        </section>

        {/* Recipient Display Name */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-3">
          <label
            htmlFor="recipient-name-input"
            className="block text-sm font-bold"
          >
            Recipient Display Name
          </label>
          <input
            id="recipient-name-input"
            type="text"
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Enter the name you want displayed on issued certificates"
            className="w-full max-w-md rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Note: The recipient name is user-provided and reflects completion of
            an independent CodeOrbit learning activity, not an accredited
            academic degree or verified legal identity.
          </p>
          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
              {error}
            </div>
          )}
        </section>

        {/* Issued Certificates */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">
            Your Issued Certificates ({certificates.length})
          </h2>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          ) : certificates.length === 0 ? (
            <p className="text-sm text-slate-500">
              No certificates issued yet. Complete an eligible learning
              activity below to generate one.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certificates.map((cert) => (
                <article
                  key={cert.id}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {cert.certificateType.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-slate-500">
                      {cert.verificationCode}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{cert.title}</h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Recipient: <strong>{cert.recipientDisplayName}</strong> ·
                    Issued {cert.issuedAt.slice(0, 10)}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Link
                      href={`/certificates/${cert.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>View Certificate</span>
                    </Link>
                    <a
                      href={`/api/certificates/${cert.id}/download`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-indigo-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </a>
                    <Link
                      href={`/certificates/verify/${cert.verificationCode}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold hover:border-indigo-500"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Verify</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Eligibility Checklist */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Certificate Eligibility</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {eligibility.map((item) => {
              const key = `${item.certificateType}:${item.targetId}`;
              return (
                <div
                  key={key}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {item.eligible ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="font-bold text-sm truncate">
                        {item.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{item.reason}</p>
                  </div>

                  {item.alreadyIssuedCertificateId ? (
                    <Link
                      href={`/certificates/${item.alreadyIssuedCertificateId}`}
                      className="shrink-0 rounded-lg border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                    >
                      Issued
                    </Link>
                  ) : item.eligible ? (
                    <button
                      type="button"
                      onClick={() => void handleIssue(item)}
                      disabled={issuingKey === key}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                      {issuingKey === key && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      <span>Generate</span>
                    </button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-medium text-slate-400">
                      Locked
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
