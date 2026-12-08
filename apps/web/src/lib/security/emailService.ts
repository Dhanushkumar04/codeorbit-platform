import { logPlatformEvent } from '@/lib/security/logger';

export interface EmailDeliveryStatus {
  configured: boolean;
  provider: 'resend' | null;
  from: string | null;
}

export function getEmailDeliveryStatus(
  env: Record<string, string | undefined> = process.env
): EmailDeliveryStatus {
  const provider = env.EMAIL_PROVIDER?.trim().toLowerCase();
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim() || null;

  if (provider === 'resend' && apiKey && from) {
    return { configured: true, provider: 'resend', from };
  }
  return { configured: false, provider: null, from: null };
}

export async function sendPlatformEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const status = getEmailDeliveryStatus();
  if (!status.configured || !status.from) {
    return { sent: false, reason: 'EMAIL_NOT_CONFIGURED' };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: status.from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
    }),
  });

  if (!res.ok) {
    logPlatformEvent('error', 'email.delivery_failed', { status: res.status });
    return { sent: false, reason: `HTTP_${res.status}` };
  }

  logPlatformEvent('info', 'email.delivered', { provider: status.provider });
  return { sent: true };
}
