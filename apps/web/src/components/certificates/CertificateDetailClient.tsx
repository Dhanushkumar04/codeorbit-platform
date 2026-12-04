'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { CertificateRecord } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function CertificateDetailClient({
  certificateId,
}: {
  certificateId: string;
}) {
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/certificates/${certificateId}`)
      .then(async (r) => {
        const d = (await r.json()) as {
          error?: string;
          certificate?: CertificateRecord;
        };
        if (!r.ok || !d.certificate) {
          throw new Error(d.error || 'Certificate not found');
        }
        return d.certificate;
      })
      .then((c) => {
        if (active) setCert(c);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [certificateId]);

  const copyVerifyLink = async () => {
    if (!cert) return;
    try {
      await navigator.clipboard.writeText(cert.verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center p-10">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <PublicHeader />
        <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 space-y-4">
          <p className="text-rose-500 font-semibold">
            {error || 'Certificate unavailable.'}
          </p>
          <Link
            href="/certificates"
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Certificates
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/certificates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Certificates</span>
          </Link>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyVerifyLink()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? 'Copied Link' : 'Copy Verification URL'}</span>
            </button>

            <a
              href={`/api/certificates/${cert.id}/download`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Certificate Preview Card */}
        <section className="rounded-2xl border-2 border-indigo-600/40 bg-slate-50 dark:bg-slate-900/80 p-8 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2 font-extrabold text-indigo-600 dark:text-indigo-400">
              <Award className="h-6 w-6" />
              <span>CODEORBIT CERTIFICATE</span>
            </div>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                cert.status === 'ISSUED'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              }`}
            >
              {cert.status}
            </span>
          </div>

          <div className="space-y-2">
            <div className="text-xs uppercase tracking-wider text-slate-500">
              This certifies that
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {cert.recipientDisplayName}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              has satisfied the completion requirements for
            </p>
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {cert.title}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <div className="text-slate-500">Certificate ID</div>
              <div className="font-mono font-semibold">{cert.id}</div>
            </div>
            <div>
              <div className="text-slate-500">Verification Code</div>
              <div className="font-mono font-semibold">
                {cert.verificationCode}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Issued Date</div>
              <div className="font-semibold">{cert.issuedAt.slice(0, 10)}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500">
            <span>
              Issued by CodeOrbit. Represents platform activity completion, not
              accredited academic credit.
            </span>
            <Link
              href={`/certificates/verify/${cert.verificationCode}`}
              className="inline-flex items-center gap-1 font-semibold text-indigo-500 hover:underline"
            >
              <span>Public Verification Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
