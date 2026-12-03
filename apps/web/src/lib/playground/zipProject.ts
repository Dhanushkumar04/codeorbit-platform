import JSZip from 'jszip';
import {
  MAX_FILE_SIZE_BYTES,
  MAX_PROJECT_FILES,
  MAX_PROJECT_SIZE_BYTES,
  validateProjectPath,
} from '@codeorbit/shared';

export async function exportProjectToZipBlob(
  files: Record<string, string>
): Promise<Blob> {
  const zip = new JSZip();
  for (const [filePath, content] of Object.entries(files)) {
    zip.file(filePath, content);
  }
  return zip.generateAsync({ type: 'blob' });
}

export async function importProjectFromZip(
  input: ArrayBuffer | Uint8Array | Blob
): Promise<{ files: Record<string, string>; skipped: string[] }> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(input);
  } catch {
    throw new Error('Invalid or corrupted ZIP archive.');
  }

  const files: Record<string, string> = {};
  const skipped: string[] = [];
  let totalBytes = 0;

  const entries = Object.values(zip.files);
  for (const entry of entries) {
    if (entry.dir) continue;

    // Ignore macOS metadata folders
    if (entry.name.startsWith('__MACOSX/') || entry.name.endsWith('.DS_Store')) {
      continue;
    }

    if (entry.name.includes('..') || entry.name.startsWith('/') || entry.name.includes('\\')) {
      throw new Error(`Unsafe path detected in ZIP: ${entry.name}`);
    }

    const check = validateProjectPath(entry.name);
    if (!check.valid) {
      skipped.push(entry.name);
      continue;
    }

    if (Object.keys(files).length >= MAX_PROJECT_FILES) {
      throw new Error(`ZIP exceeds maximum of ${MAX_PROJECT_FILES} files.`);
    }

    const content = await entry.async('string');
    const byteSize = new TextEncoder().encode(content).byteLength;
    if (byteSize > MAX_FILE_SIZE_BYTES) {
      throw new Error(`File "${entry.name}" exceeds 100KB limit.`);
    }

    totalBytes += byteSize;
    if (totalBytes > MAX_PROJECT_SIZE_BYTES) {
      throw new Error('ZIP project exceeds 512KB total size limit.');
    }

    files[check.normalized] = content;
  }

  if (Object.keys(files).length === 0) {
    throw new Error(
      'No supported files (.html, .css, .js, .ts, .json, .txt) found in ZIP.'
    );
  }

  return { files, skipped };
}
