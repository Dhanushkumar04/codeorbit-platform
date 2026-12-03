import { NextResponse } from 'next/server';
import { SUPPORTED_LANGUAGES } from '@codeorbit/shared';

export async function GET() {
  return NextResponse.json({
    languages: SUPPORTED_LANGUAGES.map((l) => ({
      id: l.id,
      displayName: l.displayName,
      fileName: l.fileName,
      fileExtension: l.fileExtension,
      editorLanguage: l.editorLanguage,
      runtimeVersion: l.runtimeVersion,
      executionMode: l.executionMode,
      enabled: l.enabled,
    })),
  });
}
