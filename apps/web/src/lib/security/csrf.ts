import { NextRequest } from 'next/server';
import { AuthError } from '@/lib/auth/authService';

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

/**
 * Defense-in-depth CSRF / Same-Origin check for state-changing requests.
 * If an Origin (or Referer) header is present, it must match the request origin
 * or configured APP_BASE_URL.
 */
export function verifySameOriginRequest(req: NextRequest): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    return;
  }

  const originHeader = req.headers.get('origin');
  const refererHeader = req.headers.get('referer');
  const candidate = originHeader || refererHeader;
  if (!candidate) {
    return;
  }

  let candidateOrigin: string;
  try {
    candidateOrigin = new URL(candidate).origin;
  } catch {
    throw new AuthError('CSRF_ORIGIN_INVALID', 'Invalid request origin.', 403);
  }

  const expectedOrigins = new Set<string>([req.nextUrl.origin]);
  if (process.env.APP_BASE_URL) {
    try {
      expectedOrigins.add(new URL(process.env.APP_BASE_URL).origin);
    } catch {
      // ignore malformed env
    }
  }

  if (!expectedOrigins.has(candidateOrigin)) {
    throw new AuthError('CSRF_ORIGIN_MISMATCH', 'Cross-origin state-changing request rejected.', 403);
  }
}
