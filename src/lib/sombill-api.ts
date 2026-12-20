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
  role: BackendRole;
  title?: string | null;
  branchId?: string | null;
  locale?: string | null;
  hue?: number | null;
  twoFactor?: boolean;
  permissions: string[];
  limits: Record<string, number>;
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

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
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

  async login(email: string, password: string): Promise<AuthSession | MfaChallenge> {
    const res = await request<AuthSession | MfaChallenge>('POST', '/auth/login', {
      email,
      password,
    });
    if (!('mfaRequired' in res)) {
      saveSession(res);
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
};
