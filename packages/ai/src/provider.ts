import { AiGenerateRequest, AiGenerateResponse, AiProviderName, AiStreamChunk } from './types';

export interface AiProvider {
  readonly name: AiProviderName;
  readonly model: string;
  generateText(request: AiGenerateRequest): Promise<AiGenerateResponse>;
  streamText(request: AiGenerateRequest): AsyncIterable<AiStreamChunk>;
}
