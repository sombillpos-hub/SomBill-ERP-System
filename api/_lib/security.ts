// Unified security wrapper for Vercel Serverless Functions:
// Enforces HTTP methods, strict CORS, no-store cache headers, sliding-window rate limiting,
// JWT authentication, RBAC roles/permissions, Zod validation, and safe error responses.
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ZodSchema } from 'zod';
import type { UserRole } from '../../shared/constants/roles';
import { roleHasPermission, type Permission } from '../../shared/constants/permissions';
import { authenticateRequest, type AuthContext } from './auth';
import { getClientIp } from './audit';
import {
  ForbiddenError,
  MethodNotAllowedError,
  TooManyRequestsError,
} from './errors';
import { handleApiError } from './response';
import { parseWithSchema } from './validation';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 120,
  windowMs: 60_000,
};

// Lightweight in-memory sliding-window limiter for warm serverless instances.
const rateLimitBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  config: RateLimitConfig = DEFAULT_RATE_LIMIT,
  now = Date.now()
): { allowed: boolean; remaining: number; resetAt: number } {
  const windowStart = now - config.windowMs;
  const timestamps = (rateLimitBuckets.get(key) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= config.maxRequests) {
    rateLimitBuckets.set(key, timestamps);
    return {
      allowed: false,
      remaining: 0,
      resetAt: timestamps[0] + config.windowMs,
    };
  }

  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - timestamps.length),
    resetAt: now + config.windowMs,
  };
}

export function resetRateLimitStore(): void {
  rateLimitBuckets.clear();
}

function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS || '';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function applyCorsAndSecurityHeaders(
  req: VercelRequest,
  res: VercelResponse,
  methods: readonly HttpMethod[]
): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const origin = req.headers.origin;
  if (origin) {
    const allowedOrigins = getAllowedOrigins();
    const host = req.headers.host;
    const isSameHost = host ? origin === `https://${host}` || origin === `http://${host}` : false;
    if (isSameHost || allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', [...methods, 'OPTIONS'].join(', '));
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Authorization, Content-Type, X-Idempotency-Key'
      );
    }
  }
}

export interface ProtectedHandlerOptions<TBody = unknown, TQuery = unknown> {
  methods: readonly HttpMethod[];
  requireAuth?: boolean;
  roles?: readonly UserRole[];
  permission?: Permission;
  bodySchema?: ZodSchema<TBody>;
  querySchema?: ZodSchema<TQuery>;
  rateLimit?: RateLimitConfig;
}

export interface ProtectedHandlerContext<TBody = unknown, TQuery = unknown> {
  req: VercelRequest;
  res: VercelResponse;
  auth: AuthContext | null;
  body: TBody;
  query: TQuery;
}

export function createProtectedHandler<TBody = unknown, TQuery = unknown>(
  options: ProtectedHandlerOptions<TBody, TQuery>,
  handler: (ctx: ProtectedHandlerContext<TBody, TQuery>) => Promise<void> | void
) {
  return async function wrappedHandler(req: VercelRequest, res: VercelResponse): Promise<void> {
    try {
      applyCorsAndSecurityHeaders(req, res, options.methods);

      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }

      const method = req.method as HttpMethod | undefined;
      if (!method || !options.methods.includes(method)) {
        res.setHeader('Allow', options.methods.join(', '));
        throw new MethodNotAllowedError([...options.methods]);
      }

      const ip = getClientIp(req) ?? 'unknown';
      const routeKey = `${ip}:${req.url?.split('?')[0] ?? 'api'}`;
      const rate = checkRateLimit(routeKey, options.rateLimit ?? DEFAULT_RATE_LIMIT);
      res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
      if (!rate.allowed) {
        throw new TooManyRequestsError();
      }

      const requireAuth = options.requireAuth ?? true;
      let auth: AuthContext | null = null;

      if (requireAuth) {
        auth = await authenticateRequest(req);

        if (options.roles && !options.roles.includes(auth.role)) {
          throw new ForbiddenError('Insufficient role permissions');
        }

        if (options.permission && !roleHasPermission(auth.role, options.permission)) {
          throw new ForbiddenError(`Missing required permission: ${options.permission}`);
        }
      }

      const body = options.bodySchema
        ? parseWithSchema(options.bodySchema, req.body)
        : (req.body as TBody);

      const query = options.querySchema
        ? parseWithSchema(options.querySchema, req.query)
        : (req.query as TQuery);

      await handler({ req, res, auth, body, query });
    } catch (err) {
      handleApiError(res, err);
    }
  };
}
