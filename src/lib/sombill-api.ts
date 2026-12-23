// Unified SomBill Backend API Client (Fastify 5 + Drizzle + Supabase PostgreSQL)
// Handles JWT bearer tokens, silent refresh-token rotation, typed errors, and SSE realtime events.

export type BackendRole =
  | 'super_admin'
  | 'owner'
  | 'manager'
  | 'cashier'
  | 'accountant'
  | 'inventory'
  | 'sales';

export interface SessionUser {
  id: string;
  code?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: BackendRole;
  title?: string | null;
  branchId?: string | null;
  locale?: string | null;
  hue?: number | null;
  twoFactor?: boolean;
  permissions: string[];
  limits: Record<string, number>;
}

export interface EnabledModules {
  pos: boolean;
  accounting: boolean;
  hr: boolean;
  warehouse: boolean;
  sales: boolean;
  ai: boolean;
}

export interface SessionOrganization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  baseCurrency: string;
  secondCurrency?: string | null;
  fxRate: number;
  logoUrl?: string | null;
  tin?: string | null;
  receiptFooter?: string | null;
  subscriptionExpiresAt?: string | null;
  graceDays?: number | null;
  enabledModules?: EnabledModules | null;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn?: string;
  user: SessionUser;
  organization: SessionOrganization | null;
  home: string;
}

export interface MfaChallenge {
  mfaRequired: true;
  challengeId: string;
  channel: string;
  destination: string;
  expiresIn: number;
  devCode?: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '/api/v1';

const SESSION_KEY = 'sombill-session';
const REMEMBER_KEY = 'sombill-remember-me';

/**
 * Per-Tab Session Security (default): stores session in `sessionStorage` so
 * opening a new browser tab always asks for email & password.
 * Only uses `localStorage` when the user explicitly opts into `rememberMe = true`.
 */
export function loadSession(): AuthSession | null {
  try {
    const tabRaw = sessionStorage.getItem(SESSION_KEY);
    if (tabRaw) return JSON.parse(tabRaw) as AuthSession;
    const remembered = localStorage.getItem(REMEMBER_KEY) === '1';
    if (remembered) {
      const persisted = localStorage.getItem(SESSION_KEY);
      if (persisted) return JSON.parse(persisted) as AuthSession;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null, rememberMe?: boolean): void {
  if (session) {
    const serialized = JSON.stringify(session);
    sessionStorage.setItem(SESSION_KEY, serialized);
    const persist = rememberMe ?? (localStorage.getItem(REMEMBER_KEY) === '1');
    if (persist) {
      localStorage.setItem(REMEMBER_KEY, '1');
      localStorage.setItem(SESSION_KEY, serialized);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
      localStorage.removeItem(SESSION_KEY);
    }
  } else {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(REMEMBER_KEY);
  }
}

export function roleToDashboardRoute(role: BackendRole): string {
  switch (role) {
    case 'super_admin':
      return '/super-admin/dashboard';
    case 'owner':
    case 'manager':
      return '/manager/dashboard';
    case 'cashier':
      return '/cashier/pos';
    case 'accountant':
      return '/accountant/dashboard';
    case 'inventory':
      return '/inventory/dashboard';
    case 'sales':
      return '/sales/dashboard';
    default:
      return '/manager/dashboard';
  }
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const current = loadSession();
  if (!current?.refreshToken) return false;

  refreshing ??= fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: current.refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) {
        saveSession(null);
        return false;
      }
      const next = (await res.json()) as AuthSession;
      saveSession(next);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  query?: Record<string, unknown>,
  retry = true
): Promise<T> {
  const qs = query
    ? '?' +
      new URLSearchParams(
        Object.entries(query)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => [k, String(v)])
      ).toString()
    : '';

  const session = loadSession();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session?.accessToken) headers['Authorization'] = `Bearer ${session.accessToken}`;

  const res = await fetch(`${API_BASE_URL}${path}${qs === '?' ? '' : qs}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retry && session && (await refreshTokens())) {
    return request<T>(method, path, body, query, false);
  }

  const json = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.error?.code ?? 'API_ERROR',
      json?.error?.message ?? res.statusText ?? 'Request failed',
      json?.error?.details
    );
  }

  return json as T;
}

export const sombillApi = {
  get: <T = unknown>(path: string, query?: Record<string, unknown>) =>
    request<T>('GET', path, undefined, query),
  post: <T = unknown>(path: string, body?: unknown) =>
    request<T>('POST', path, body ?? {}),
  patch: <T = unknown>(path: string, body?: unknown) =>
    request<T>('PATCH', path, body ?? {}),
  delete: <T = unknown>(path: string, body?: unknown) =>
    request<T>('DELETE', path, body),

  /** Subscribe to Server-Sent Events (notifications, approvals). */
  events(onEvent: (type: string, data: unknown) => void): () => void {
    const s = loadSession();
    if (!s?.accessToken) return () => {};
    const es = new EventSource(
      `${API_BASE_URL}/events?access_token=${encodeURIComponent(s.accessToken)}`
    );
    for (const type of ['notification', 'approval.created', 'approval.decided']) {
      es.addEventListener(type, (evt) => {
        try {
          onEvent(type, JSON.parse((evt as MessageEvent).data));
        } catch {
          // ignore malformed SSE payloads
        }
      });
    }
    return () => es.close();
  },
};

export const authApi = {
  session: loadSession,

  async login(email: string, password: string, rememberMe = false): Promise<AuthSession | MfaChallenge> {
    const res = await request<AuthSession | MfaChallenge>('POST', '/auth/login', {
      email,
      password,
    });
    if (!('mfaRequired' in res)) {
      saveSession(res, rememberMe);
    }
    return res;
  },

  async pin(org: string, branch: string, pin: string, terminal?: string): Promise<AuthSession> {
    const res = await request<AuthSession>('POST', '/auth/pin', {
      org,
      branch,
      pin,
      terminal,
    });
    saveSession(res);
    return res;
  },

  requestOtp(payload: { phone?: string; email?: string; channel?: 'sms' | 'whatsapp' | 'email' }) {
    return request<{ challengeId: string; channel: string; destination: string; expiresIn: number; devCode?: string }>(
      'POST',
      '/auth/otp/request',
      payload
    );
  },

  async verifyOtp(challengeId: string, code: string): Promise<AuthSession> {
    const res = await request<AuthSession>('POST', '/auth/otp/verify', {
      challengeId,
      code,
    });
    saveSession(res);
    return res;
  },

  async me(): Promise<{ user: SessionUser; organization: SessionOrganization | null }> {
    return request('GET', '/auth/me');
  },

  async logout(): Promise<void> {
    await request('POST', '/auth/logout').catch(() => {});
    saveSession(null);
  },

  requestRecoveryOtp(email: string) {
    return request<{ challengeId: string; email: string; maskedEmail: string; expiresIn: number; devCode?: string }>(
      'POST',
      '/auth/recovery/request',
      { email }
    );
  },

  resetPasswordWithOtp(challengeId: string, code: string, newPassword: string) {
    return request<{ ok: boolean; email: string }>('POST', '/auth/recovery/reset', {
      challengeId,
      code,
      newPassword,
    });
  },

  verifyUnlock(secret: string) {
    return request<{ ok: boolean }>('POST', '/auth/verify-unlock', { secret });
  },
};

export interface RecycleBinRecord {
  id: string;
  orgId: string | null;
  branchId: string | null;
  entityType: string;
  entityId: string;
  label: string;
  subtitle: string | null;
  module: string;
  payload: Record<string, unknown>;
  deletedBy: string | null;
  deletedByName: string | null;
  deletedAt: string;
  restoredAt: string | null;
  restoredBy: string | null;
}

export const recycleBinApi = {
  list(params?: { entityType?: string; includeRestored?: boolean }) {
    return request<{ items: RecycleBinRecord[] }>('GET', '/recycle-bin', undefined, params);
  },
  archive(input: {
    entityType: string;
    entityId: string;
    label: string;
    subtitle?: string;
    module: string;
    payload?: Record<string, unknown>;
  }) {
    return request<RecycleBinRecord>('POST', '/recycle-bin', input);
  },
  restore(id: string) {
    return request<RecycleBinRecord>('POST', `/recycle-bin/${id}/restore`, {});
  },
  bulkRestore(ids: string[]) {
    return request<{ restored: number }>('POST', '/recycle-bin/bulk-restore', { ids });
  },
  purge(id: string) {
    return request<{ ok: boolean; id: string }>('DELETE', `/recycle-bin/${id}`);
  },
};
