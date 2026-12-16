// Immutable audit trail recorder with automatic sensitive-key redaction.
import type { VercelRequest } from '@vercel/node';
import { createSupabaseAdminClient } from './supabase';
import { logger } from './logger';

const SENSITIVE_KEY_PATTERN = /(password|secret|token|authorization|service_role|api_key|apikey)/i;

export function redactSensitiveData(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item));
  }
  if (value !== null && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      output[key] = SENSITIVE_KEY_PATTERN.test(key) ? '[REDACTED]' : redactSensitiveData(val);
    }
    return output;
  }
  return value;
}

export function getClientIp(req?: VercelRequest): string | null {
  if (!req) return null;
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress ?? null;
}

export interface AuditLogInput {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  req?: VercelRequest;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    const admin = createSupabaseAdminClient();
    const userAgent =
      typeof input.req?.headers['user-agent'] === 'string'
        ? input.req.headers['user-agent']
        : null;

    const { error } = await admin.from('audit_logs').insert({
      actor_id: input.actorId,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      old_values: input.oldValues ? redactSensitiveData(input.oldValues) : null,
      new_values: input.newValues ? redactSensitiveData(input.newValues) : null,
      ip_address: getClientIp(input.req),
      user_agent: userAgent,
    });

    if (error) {
      logger.warn('Failed to persist audit log entry', {
        action: input.action,
        entityType: input.entityType,
        dbError: error.message,
      });
    }
  } catch (err) {
    logger.warn('Audit logger encountered an unexpected error', {
      action: input.action,
      error: err instanceof Error ? err.message : 'unknown',
    });
  }
}
