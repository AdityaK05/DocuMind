import type { RequestHandler, Response } from 'express';
import type { z } from 'zod';
import type { AuthenticatedRequest } from './middleware/auth';

export class HttpError extends Error {
  constructor(public status: number, message: string, cause?: unknown) {
    super(message, { cause });
  }
}

// Express 4 does not catch rejected promises.
export const route = (handler: (req: AuthenticatedRequest, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    handler(req, res).catch(next);
  };

export function parse<S extends z.ZodTypeAny>(schema: S, input: unknown): z.infer<S> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const [issue] = result.error.issues;
  throw new HttpError(400, `Invalid ${issue.path.join('.') || 'request'}: ${issue.message}. Correct it and try again.`);
}
