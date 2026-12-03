import { z } from 'zod';

export const LanguageIdSchema = z.enum([
  'python',
  'c',
  'cpp',
  'java',
  'javascript',
  'php',
  'typescript',
  'csharp',
  'go',
  'rust',
]);

export const ExecutionStatusSchema = z.enum([
  'QUEUED',
  'RUNNING',
  'COMPLETED',
  'COMPILATION_ERROR',
  'RUNTIME_ERROR',
  'TIMEOUT',
  'RESOURCE_LIMIT_EXCEEDED',
  'CANCELLED',
  'INTERNAL_ERROR',
]);

export type ExecutionStatus = z.infer<typeof ExecutionStatusSchema>;

export const ExecuteRequestSchema = z.object({
  language: LanguageIdSchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(100_000, 'Source code exceeds 100KB limit'),
  stdin: z.string().max(65_536, 'Standard input exceeds 64KB limit').optional().default(''),
  executionOptions: z
    .object({
      cpuTimeLimitSec: z.number().min(1).max(10).optional(),
      memoryLimitKb: z.number().min(16000).max(256000).optional(),
    })
    .optional(),
});

export type ExecuteRequest = z.infer<typeof ExecuteRequestSchema>;

export const ExecuteResponseSchema = z.object({
  executionId: z.string(),
  language: LanguageIdSchema,
  status: ExecutionStatusSchema,
  statusDescription: z.string(),
  stdout: z.string(),
  stderr: z.string(),
  compileOutput: z.string(),
  exitCode: z.number().nullable(),
  executionTimeMs: z.number().nullable(),
  memoryKb: z.number().nullable(),
  errorType: z
    .enum(['NONE', 'COMPILATION', 'RUNTIME', 'TIMEOUT', 'RESOURCE_LIMIT', 'VALIDATION', 'PROVIDER'])
    .default('NONE'),
  truncated: z.boolean().default(false),
});

export type ExecuteResponse = z.infer<typeof ExecuteResponseSchema>;
