import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/execute/route';

describe('POST /api/execute', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 for empty source code', async () => {
    const req = new NextRequest('http://localhost/api/execute', {
      method: 'POST',
      body: JSON.stringify({ language: 'python', sourceCode: '' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 for unsupported language', async () => {
    const req = new NextRequest('http://localhost/api/execute', {
      method: 'POST',
      body: JSON.stringify({ language: 'scala', sourceCode: 'object Main {}' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('accepts Phase 2 language (rust) and maps Judge0 response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'tok-rust',
        stdout: Buffer.from('Hello, World!\n').toString('base64'),
        stderr: null,
        compile_output: null,
        time: '0.015',
        memory: 4096,
        exit_code: 0,
        status: { id: 3, description: 'Accepted' },
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const req = new NextRequest('http://localhost/api/execute', {
      method: 'POST',
      body: JSON.stringify({
        language: 'rust',
        sourceCode: 'fn main() { println!("Hello, World!"); }',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.language).toBe('rust');
    expect(json.status).toBe('COMPLETED');
    expect(json.stdout).toBe('Hello, World!\n');
  });

  it('forwards valid request to Judge0 and decodes base64 output', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'tok-123',
        stdout: Buffer.from('Hello, Batman\n').toString('base64'),
        stderr: null,
        compile_output: null,
        time: '0.042',
        memory: 10240,
        exit_code: 0,
        status: { id: 3, description: 'Accepted' },
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const req = new NextRequest('http://localhost/api/execute', {
      method: 'POST',
      body: JSON.stringify({
        language: 'python',
        sourceCode: 'name = input()\nprint("Hello,", name)',
        stdin: 'Batman',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('COMPLETED');
    expect(json.stdout).toBe('Hello, Batman\n');
    expect(json.executionTimeMs).toBe(42);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
