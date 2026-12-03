// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import JSZip from 'jszip';
import {
  MULTI_FILE_TEMPLATES,
  ProjectPayloadSchema,
  validateFolderPath,
  validateProjectPath,
} from '@codeorbit/shared';
import { buildMultiFilePreviewDocument } from '@/lib/playground/buildMultiFilePreview';
import {
  exportProjectToZipBlob,
  importProjectFromZip,
} from '@/lib/playground/zipProject';
import { POST as createProjectRoute } from '@/app/api/projects/route';
import {
  DELETE as deleteProjectRoute,
  GET as getProjectRoute,
  PUT as updateProjectRoute,
} from '@/app/api/projects/[id]/route';

describe('Multi-File Validation, Preview & ZIP Security', () => {
  it('validates paths and blocks path traversal and disallowed extensions', () => {
    expect(validateProjectPath('styles/main.css').valid).toBe(true);
    expect(validateProjectPath('data/weather.json').valid).toBe(true);
    expect(validateProjectPath('../secret.js').valid).toBe(false);
    expect(validateProjectPath('/etc/passwd.txt').valid).toBe(false);
    expect(validateProjectPath('scripts\\evil.js').valid).toBe(false);
    expect(validateProjectPath('malware.exe').valid).toBe(false);
    expect(validateFolderPath('../bad').valid).toBe(false);
    expect(validateFolderPath('components/ui').valid).toBe(true);
  });

  it('enforces file count and size limits in ProjectPayloadSchema', () => {
    const tooMany: Record<string, string> = {};
    for (let i = 0; i < 41; i++) tooMany[`f${i}.txt`] = 'hi';
    expect(
      ProjectPayloadSchema.safeParse({ title: 'Big', files: tooMany }).success
    ).toBe(false);

    expect(
      ProjectPayloadSchema.safeParse({
        title: 'HugeFile',
        files: { 'big.txt': 'x'.repeat(101 * 1024) },
      }).success
    ).toBe(false);
  });

  it('builds multi-file preview resolving CSS, JS, JSON, and missing assets', () => {
    const portfolio = MULTI_FILE_TEMPLATES[0];
    const doc = buildMultiFilePreviewDocument({
      files: {
        ...portfolio.files,
        'index.html':
          portfolio.files['index.html'] +
          '<script src="./missing.js"></script>',
      },
      channelId: 'ch-multi',
    });

    expect(doc).toContain('<style data-file="styles/main.css">');
    expect(doc).toContain('<script data-file="scripts/app.js">');
    expect(doc).toContain('data/projects.json');
    expect(doc).toContain('Missing script: ./missing.js');
  });

  it('exports and imports project ZIPs safely and rejects traversal ZIPs', async () => {
    const files = {
      'index.html': '<h1>ZIP Test</h1>',
      'styles/app.css': 'h1 { color: red; }',
    };
    const blob = await exportProjectToZipBlob(files);
    const buf = await blob.arrayBuffer();
    const imported = await importProjectFromZip(buf);
    expect(imported.files).toEqual(files);

    // Malicious ZIP with backslash path in raw ZIP entry header
    const evilZip = new JSZip();
    evilZip.file('aa/escape.js', 'alert(1)');
    const rawBuf = await evilZip.generateAsync({ type: 'uint8array' });
    const rawText = Buffer.from(rawBuf).toString('latin1').replaceAll('aa/escape.js', 'aa\\escape.js');
    const evilBuf = Uint8Array.from(Buffer.from(rawText, 'latin1'));
    await expect(importProjectFromZip(evilBuf)).rejects.toThrow(/Unsafe path/i);

    // Corrupted ZIP
    await expect(
      importProjectFromZip(new Uint8Array([1, 2, 3, 4]))
    ).rejects.toThrow(/Invalid or corrupted ZIP/i);
  });

  it('persists, shares, enforces private/owner access, and deletes via /api/projects', async () => {
    const ownerHeader = { 'x-owner-token': 'owner-token-12345' };
    const otherHeader = { 'x-owner-token': 'other-user-99999' };

    // Create public read-only project
    const createRes = await createProjectRoute(
      new NextRequest('http://localhost/api/projects', {
        method: 'POST',
        headers: ownerHeader,
        body: JSON.stringify({
          title: 'Shared Demo',
          visibility: 'PUBLIC_READONLY',
          files: { 'index.html': '<h1>Shared</h1>' },
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const { project } = await createRes.json();
    expect(project.id).toMatch(/^[a-zA-Z0-9_-]{8,32}$/);
    expect(project.isOwner).toBe(true);

    // Another user can read public project as non-owner
    const otherGet = await getProjectRoute(
      new NextRequest(`http://localhost/api/projects/${project.id}`, {
        headers: otherHeader,
      }),
      { params: Promise.resolve({ id: project.id }) }
    );
    expect(otherGet.status).toBe(200);
    const otherJson = await otherGet.json();
    expect(otherJson.project.isOwner).toBe(false);

    // Non-owner cannot update
    const otherPut = await updateProjectRoute(
      new NextRequest(`http://localhost/api/projects/${project.id}`, {
        method: 'PUT',
        headers: otherHeader,
        body: JSON.stringify({
          title: 'Hijacked',
          visibility: 'PUBLIC_READONLY',
          files: { 'index.html': '<h1>Nope</h1>' },
        }),
      }),
      { params: Promise.resolve({ id: project.id }) }
    );
    expect(otherPut.status).toBe(403);

    // Owner updates to PRIVATE (version increments to 2)
    const ownerPut = await updateProjectRoute(
      new NextRequest(`http://localhost/api/projects/${project.id}`, {
        method: 'PUT',
        headers: ownerHeader,
        body: JSON.stringify({
          title: 'Private Demo',
          visibility: 'PRIVATE',
          files: { 'index.html': '<h1>Private</h1>' },
        }),
      }),
      { params: Promise.resolve({ id: project.id }) }
    );
    expect(ownerPut.status).toBe(200);
    expect((await ownerPut.json()).project.version).toBe(2);

    // Non-owner is blocked (403) from PRIVATE project
    const blockedGet = await getProjectRoute(
      new NextRequest(`http://localhost/api/projects/${project.id}`, {
        headers: otherHeader,
      }),
      { params: Promise.resolve({ id: project.id }) }
    );
    expect(blockedGet.status).toBe(403);

    // Invalid & nonexistent project IDs
    const badIdRes = await getProjectRoute(
      new NextRequest('http://localhost/api/projects/bad'),
      { params: Promise.resolve({ id: 'bad' }) }
    );
    expect(badIdRes.status).toBe(400);

    const notFoundRes = await getProjectRoute(
      new NextRequest('http://localhost/api/projects/missing12345'),
      { params: Promise.resolve({ id: 'missing12345' }) }
    );
    expect(notFoundRes.status).toBe(404);

    // Owner deletes project
    const delRes = await deleteProjectRoute(
      new NextRequest(`http://localhost/api/projects/${project.id}`, {
        method: 'DELETE',
        headers: ownerHeader,
      }),
      { params: Promise.resolve({ id: project.id }) }
    );
    expect(delRes.status).toBe(200);
  });
});
