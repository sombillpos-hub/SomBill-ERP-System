// Standardized JSON response builders and error handler for Vercel Serverless Functions.
import type { VercelResponse } from '@vercel/node';
import type { ApiResponse } from '../../shared/types/common.types';
import { AppError } from './errors';
import { logger } from './logger';

export function sendSuccess<T>(res: VercelResponse, data: T, statusCode = 200): void {
  const body: ApiResponse<T> = { success: true, data };
  res.status(statusCode).json(body);
}

export function sendError(
  res: VercelResponse,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown
): void {
  const body: ApiResponse<never> = {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
  res.status(statusCode).json(body);
}

export function handleApiError(res: VercelResponse, err: unknown): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(err.message, { code: err.code, details: err.details });
    }
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  const message = err instanceof Error ? err.message : 'An unexpected error occurred';
  logger.error('Unhandled API error', { message });
  sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected server error occurred');
}
