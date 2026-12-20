/**
 * Drop-in API client for the SomBill dashboards (copy to src/lib/api.ts).
 * Handles the bearer token, silent refresh-token rotation and the error shape.
 *
 *   import { api, auth } from '@/lib/api'
 *   await auth.login('hodan@hodanfashion.so', 'SomBill@2026')
 *   const kpis = await api.get('/dashboard/overview')
 *   useQuery({ queryKey: ['products', q], queryFn: () => api.get('/catalog/products', { q }) })
 */
const BASE = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL ?? 'http://localhost:4000/api/v1'
const KEY = 'sombill-session'

type Session = { accessToken: string; refreshToken: string; user: Record<string, unknown>; organization: Record<string, unknown> | null; home: string }
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) { super(message) }
}

const load = (): Session | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null } }
const save = (s: Session | null) => (s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY))
let refreshing: Promise<boolean> | null = null

async function refresh(): Promise<boolean> {
  const s = load()
  if (!s) return false
  refreshing ??= fetch(`${BASE}/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: s.refreshToken }) })
    .then(async (r) => { if (!r.ok) { save(null); return false } save(await r.json()); return true })
    .finally(() => { refreshing = null })
  return refreshing
}

async function request<T>(method: string, path: string, body?: unknown, query?: Record<string, unknown>, retry = true): Promise<T> {
  const qs = query ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)])) : ''
  const s = load()
  const res = await fetch(`${BASE}${path}${qs}`, {
    method,
    headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(s ? { Authorization: `Bearer ${s.accessToken}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401 && retry && s && (await refresh())) return request<T>(method, path, body, query, false)
  const json = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, json?.error?.code ?? 'error', json?.error?.message ?? res.statusText, json?.error?.details)
  return json as T
}

export const api = {
  get: <T = any>(p: string, q?: Record<string, unknown>) => request<T>('GET', p, undefined, q),
  post: <T = any>(p: string, b?: unknown) => request<T>('POST', p, b ?? {}),
  patch: <T = any>(p: string, b?: unknown) => request<T>('PATCH', p, b ?? {}),
  /** Live events (notifications, approvals). Returns an unsubscribe fn. */
  events(on: (type: string, data: any) => void) {
    const s = load(); if (!s) return () => {}
    const es = new EventSource(`${BASE}/events?access_token=${encodeURIComponent(s.accessToken)}`)
    for (const t of ['notification', 'approval.created', 'approval.decided']) es.addEventListener(t, (e) => on(t, JSON.parse((e as MessageEvent).data)))
    return () => es.close()
  },
}

export const auth = {
  session: load,
  async login(email: string, password: string) {
    const r = await request<Session & { mfaRequired?: boolean; challengeId?: string }>('POST', '/auth/login', { email, password })
    if (!r.mfaRequired) save(r)
    return r
  },
  async pin(org: string, branch: string, pin: string, terminal?: string) { const r = await request<Session>('POST', '/auth/pin', { org, branch, pin, terminal }); save(r); return r },
  requestOtp: (b: { phone?: string; email?: string; channel?: 'sms' | 'whatsapp' | 'email' }) => request<{ challengeId: string; devCode?: string }>('POST', '/auth/otp/request', b),
  async verifyOtp(challengeId: string, code: string) { const r = await request<Session>('POST', '/auth/otp/verify', { challengeId, code }); save(r); return r },
  async logout() { await request('POST', '/auth/logout').catch(() => {}); save(null) },
}
