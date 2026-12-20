import { buildApp, type App } from '../src/app.js'

export const PASSWORD = 'SomBill@2026'
let app: App
export async function getApp() {
  app ??= await buildApp({ logger: false })
  await app.ready()
  return app
}
export async function login(email: string) {
  const a = await getApp()
  const r = await a.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email, password: PASSWORD } })
  if (r.statusCode !== 200) throw new Error(`login ${email}: ${r.body}`)
  return r.json().accessToken as string
}
type Opts = { token?: string; body?: unknown; query?: Record<string, string> }
export async function api(method: 'GET' | 'POST' | 'PATCH', url: string, o: Opts = {}) {
  const a = await getApp()
  const r = await a.inject({ method, url: `/api/v1${url}`, payload: o.body as object, query: o.query, headers: o.token ? { authorization: `Bearer ${o.token}` } : {} })
  return { status: r.statusCode, body: r.body ? r.json() : null }
}
