import Link from 'next/link';
import { Award, Ban, CheckCircle2, XCircle } from 'lucide-react';
import { PublicCertificateVerification } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function CertificateVerifyClient({
  verification,
  code,
}: {
  verification: PublicCertificateVerification;
  code: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 space-y-6">
          <div className="flex items-center gap-3">
            {verification.valid ? (
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            ) : verification.status === 'REVOKED' ? (
              <Ban className="h-8 w-8 text-rose-500" />
            ) : (
              <XCircle className="h-8 w-8 text-rose-500" />
            )}
            <div>
              <h1 className="text-2xl font-extrabold">
                {verification.valid
                  ? 'Valid CodeOrbit Certificate'
                  : verification.status === 'REVOKED'
                  ? 'Certificate Revoked'
                  : 'Invalid Verification Code'}
              </h1>
              <p className="text-xs font-mono text-slate-500">Code: {code}</p>
            </div>
          </div>

          {verification.status === 'NOT_FOUND' ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No certificate matching verification code{' '}
              <span className="font-mono font-semibold">{code}</span> was found
              in CodeOrbit records.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 text-sm border-t border-b border-slate-200 dark:border-slate-800 py-4">
                <div>
                  <div className="text-xs text-slate-500">Recipient Name</div>
                  <div className="font-bold">
                    {verification.recipientDisplayName}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Achievement</div>
                  <div className="font-bold">{verification.title}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Certificate Type</div>
                  <div className="font-semibold">
                    {verification.certificateType?.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Issuer</div>
                  <div className="font-semibold inline-flex items-center gap-1">
                    <Award className="h-4 w-4 text-indigo-500" />
                    <span>{verification.issuerName}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Completion Date</div>
                  <div>{verification.completionDate?.slice(0, 10)}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Issue Date</div>
                  <div>{verification.issuedAt?.slice(0, 10)}</div>
                </div>
              </div>

              {verification.disclaimer && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {verification.disclaimer}
                </p>
              )}
            </div>
          )}

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Return to CodeOrbit
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
