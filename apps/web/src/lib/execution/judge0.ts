import {
  ExecuteRequest,
  ExecuteResponse,
  ExecutionStatus,
  getLanguageConfig,
} from '@codeorbit/shared';

interface Judge0SubmissionResponse {
  token?: string;
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  exit_code?: number | null;
  status?: {
    id: number;
    description: string;
  };
}

function encodeBase64(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64');
}

function decodeBase64(value: string | null | undefined): string {
  if (!value) return '';
  try {
    return Buffer.from(value, 'base64').toString('utf8');
  } catch {
    return value;
  }
}

function truncateOutput(text: string, maxBytes: number): { value: string; truncated: boolean } {
  const buf = Buffer.from(text, 'utf8');
  if (buf.byteLength <= maxBytes) {
    return { value: text, truncated: false };
  }
  const sliced = buf.subarray(0, maxBytes).toString('utf8');
  return {
    value: `${sliced}\n\n[Output truncated: exceeded ${Math.round(maxBytes / 1024)}KB limit]`,
    truncated: true,
  };
}

function mapJudge0Status(statusId?: number): {
  status: ExecutionStatus;
  errorType: ExecuteResponse['errorType'];
} {
  switch (statusId) {
    case 1:
      return { status: 'QUEUED', errorType: 'NONE' };
    case 2:
      return { status: 'RUNNING', errorType: 'NONE' };
    case 3:
      return { status: 'COMPLETED', errorType: 'NONE' };
    case 4:
      return { status: 'COMPLETED', errorType: 'NONE' };
    case 5:
      return { status: 'TIMEOUT', errorType: 'TIMEOUT' };
    case 6:
      return { status: 'COMPILATION_ERROR', errorType: 'COMPILATION' };
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return { status: 'RUNTIME_ERROR', errorType: 'RUNTIME' };
    default:
      return { status: 'INTERNAL_ERROR', errorType: 'PROVIDER' };
  }
}

function buildProviderHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (process.env.JUDGE0_AUTH_TOKEN) {
    headers['X-Auth-Token'] = process.env.JUDGE0_AUTH_TOKEN;
  }
  if (process.env.JUDGE0_RAPIDAPI_KEY) {
    headers['x-rapidapi-key'] = process.env.JUDGE0_RAPIDAPI_KEY;
    headers['x-rapidapi-host'] =
      process.env.JUDGE0_RAPIDAPI_HOST || 'judge0-ce.p.rapidapi.com';
  }
  return headers;
}

export async function executeWithJudge0(
  request: ExecuteRequest,
  signal?: AbortSignal
): Promise<ExecuteResponse> {
  const langConfig = getLanguageConfig(request.language);
  if (!langConfig) {
    return {
      executionId: 'invalid',
      language: request.language,
      status: 'INTERNAL_ERROR',
      statusDescription: 'Language is disabled or unsupported',
      stdout: '',
      stderr: '',
      compileOutput: '',
      exitCode: null,
      executionTimeMs: null,
      memoryKb: null,
      errorType: 'VALIDATION',
      truncated: false,
    };
  }

  const baseUrl = (process.env.JUDGE0_API_URL || 'https://ce.judge0.com').replace(/\/+$/, '');
  const headers = buildProviderHeaders();

  const cpuLimit = request.executionOptions?.cpuTimeLimitSec ?? langConfig.limits.cpuTimeLimitSec;
  const wallLimit = Math.max(cpuLimit + 3, langConfig.limits.wallTimeLimitSec);
  const memoryLimit = request.executionOptions?.memoryLimitKb ?? langConfig.limits.memoryLimitKb;

  const payload = {
    language_id: langConfig.judge0LanguageId,
    source_code: encodeBase64(request.sourceCode),
    stdin: encodeBase64(request.stdin ?? ''),
    cpu_time_limit: cpuLimit,
    wall_time_limit: wallLimit,
    memory_limit: memoryLimit,
  };

  const submitRes = await fetch(
    `${baseUrl}/submissions?base64_encoded=true&wait=true`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal,
    }
  );

  if (!submitRes.ok) {
    const errText = await submitRes.text().catch(() => '');
    throw new Error(`Execution provider returned HTTP ${submitRes.status}: ${errText.slice(0, 200)}`);
  }

  let result: Judge0SubmissionResponse = await submitRes.json();

  // Poll if Judge0 returned Queued (1) or Processing (2)
  let attempts = 0;
  while ((result.status?.id === 1 || result.status?.id === 2) && result.token && attempts < 10) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    const pollRes = await fetch(
      `${baseUrl}/submissions/${result.token}?base64_encoded=true`,
      { headers, signal }
    );
    if (!pollRes.ok) break;
    result = await pollRes.json();
    attempts += 1;
  }

  const rawStdout = decodeBase64(result.stdout);
  const rawStderr = decodeBase64(result.stderr) || decodeBase64(result.message);
  const rawCompile = decodeBase64(result.compile_output);

  const maxBytes = langConfig.limits.maxOutputBytes;
  const out = truncateOutput(rawStdout, maxBytes);
  const err = truncateOutput(rawStderr, maxBytes);
  const comp = truncateOutput(rawCompile, maxBytes);

  const { status, errorType } = mapJudge0Status(result.status?.id);
  const timeMs = result.time ? Math.round(parseFloat(result.time) * 1000) : null;

  return {
    executionId: result.token || crypto.randomUUID(),
    language: request.language,
    status,
    statusDescription: result.status?.description || status,
    stdout: out.value,
    stderr: err.value,
    compileOutput: comp.value,
    exitCode: result.exit_code ?? (status === 'COMPLETED' ? 0 : null),
    executionTimeMs: Number.isFinite(timeMs) ? timeMs : null,
    memoryKb: result.memory ?? null,
    errorType,
    truncated: out.truncated || err.truncated || comp.truncated,
  };
}
