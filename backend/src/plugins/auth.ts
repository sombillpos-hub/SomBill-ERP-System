import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
import type { FastifyReply, FastifyRequest, preHandlerHookHandler } from 'fastify'
import { env } from '../env.js'
import { forbidden, unauthorized } from '../lib/errors.js'
import type { Role } from '../lib/rbac.js'

export interface AuthCtx {
  userId: string
  orgId: string // '' for platform super admins
  role: Role
  branchId: string | null
  perms: string[]
  limits: Record<string, number>
  sessionId: string
  name: string
}
interface TokenPayload { sub: string; org: string | null; role: Role; br: string | null; perms: string[]; lim: Record<string, number>; sid: string; name: string; typ: 'access' | 'override' }

declare module 'fastify' {
  interface FastifyRequest { auth: AuthCtx }
  interface FastifyInstance {
    authenticate: preHandlerHookHandler
  }
}
declare module '@fastify/jwt' {
  interface FastifyJWT { payload: TokenPayload; user: TokenPayload }
}

export default fp(async (app) => {
  await app.register(jwt, { secret: env.JWT_SECRET, sign: { expiresIn: env.ACCESS_TOKEN_TTL } })
  app.decorateRequest('auth', null as unknown as AuthCtx)

  app.decorate('authenticate', async (req: FastifyRequest) => {
    let p: TokenPayload
    try {
      // EventSource can't set headers, so the SSE route may pass ?access_token=
      const q = req.query as { access_token?: string } | undefined
      p = q?.access_token && !req.headers.authorization ? app.jwt.verify<TokenPayload>(q.access_token) : await req.jwtVerify<TokenPayload>()
    } catch {
      throw unauthorized('Invalid or expired token')
    }
    if (p.typ !== 'access') throw unauthorized('Wrong token type')
    req.auth = { userId: p.sub, orgId: p.org ?? '', role: p.role, branchId: p.br, perms: p.perms, limits: p.lim, sessionId: p.sid, name: p.name }
  })
}, { name: 'auth' })

export function signAccess(app: { jwt: { sign: (p: TokenPayload, o?: object) => string } }, c: Omit<AuthCtx, 'sessionId'> & { sessionId: string }) {
  return app.jwt.sign({ sub: c.userId, org: c.orgId || null, role: c.role, br: c.branchId, perms: c.perms, lim: c.limits, sid: c.sessionId, name: c.name, typ: 'access' })
}

/* ───────── guards ───────── */
const ensureAuth = (req: FastifyRequest) => { if (!req.auth) throw unauthorized() }

/** Tenant user holding ANY of the given permissions (owner always passes). */
export const can = (...perms: string[]): preHandlerHookHandler => async (req: FastifyRequest, _rep: FastifyReply) => {
  ensureAuth(req)
  if (req.auth.role === 'super_admin' || !req.auth.orgId) throw forbidden('Tenant account required')
  if (req.auth.role === 'owner' || perms.length === 0) return
  if (!perms.some((p) => req.auth.perms.includes(p))) throw forbidden(`Requires permission: ${perms.join(' or ')}`)
}
/** Tenant user with one of these roles. */
export const roles = (...rs: Role[]): preHandlerHookHandler => async (req: FastifyRequest) => {
  ensureAuth(req)
  if (!req.auth.orgId) throw forbidden('Tenant account required')
  if (req.auth.role !== 'owner' && !rs.includes(req.auth.role)) throw forbidden(`Requires role: ${rs.join(' or ')}`)
}
export const superAdmin: preHandlerHookHandler = async (req: FastifyRequest) => {
  ensureAuth(req)
  if (req.auth.role !== 'super_admin') throw forbidden('Super admin only')
}
/** Staff tied to a branch (cashier, sales, inventory) only act on their branch unless they hold the global role. */
export function branchScope(req: FastifyRequest, requested?: string | null): string | null {
  const global = ['owner', 'manager', 'accountant'].includes(req.auth.role)
  if (global) return requested ?? null
  if (req.auth.role === 'inventory') return requested ?? req.auth.branchId
  if (requested && req.auth.branchId && requested !== req.auth.branchId) throw forbidden('You can only work in your own branch')
  return req.auth.branchId ?? requested ?? null
}
export const limitOf = (req: FastifyRequest, key: string) => (req.auth.role === 'owner' ? Infinity : req.auth.limits[key] ?? 0)
