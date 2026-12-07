import { NextRequest } from 'next/server';
import { TutorChatSchema } from '@codeorbit/shared';
import { isAiProviderError } from '@codeorbit/ai';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { toAiErrorResponse } from '@/lib/ai/guard';
import { streamTutorChat } from '@/lib/ai/tutorService';

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = TutorChatSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: 'Invalid chat stream request.', code: 'AI_REQUEST_INVALID' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of streamTutorChat(ownerToken, parsed.data, request.signal)) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
        controller.close();
      } catch (err) {
        const errorPayload = isAiProviderError(err)
          ? { type: 'error', error: err.message, code: err.code }
          : { type: 'error', error: 'Streaming failed.', code: 'AI_PROVIDER_ERROR' };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorPayload)}\n\n`));
        controller.close();
      }
    },
  });

  try {
    const response = new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
    if (isNew) {
      applyOwnerTokenCookie(response as never, ownerToken);
    }
    return response;
  } catch (err) {
    return toAiErrorResponse(err);
  }
}
