// Request body and query validation helpers using Zod.
import type { ZodSchema } from 'zod';
import { ValidationError } from './errors';

export function parseWithSchema<T>(schema: ZodSchema<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ValidationError('Invalid request payload', details);
  }
  return result.data;
}
