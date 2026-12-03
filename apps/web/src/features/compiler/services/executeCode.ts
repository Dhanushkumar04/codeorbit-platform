import { ExecuteRequest, ExecuteResponse } from '@codeorbit/shared';

export async function executeCodeRequest(
  payload: ExecuteRequest,
  signal?: AbortSignal
): Promise<ExecuteResponse> {
  const response = await fetch('/api/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      `Execution failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return data as ExecuteResponse;
}
