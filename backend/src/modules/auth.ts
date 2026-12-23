import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { and, eq, gt, isNull, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { branches, organizations, otpCodes, sessions, users } from '../db/schema.js'
import { env } from '../env.js'
import { hashSecret, otpCode, randomToken, sha256, verifySecret } from '../lib/crypto.js'
import { badRequest, forbidden, notFound, unauthorized } from '../lib/errors.js'
import { sendOtp } from '../lib/messaging.js'
import { logActivity } from '../lib/notify.js'
import { effectiveLimits, effectivePerms, ROLE_HOME, type Role } from '../lib/rbac.js'
import { signAccess, type AuthCtx } from '../plugins/auth.js'

type UserRow = typeof users.$inferSelect
const MAX_FAILS = 5
const LOCK_MINUTES = 15
const digits = (s: string) => s.replace(/[^0-9]/g, '')
const mask = (s: string) => (s.includes('@') ? s.replace(/^(.).*(@.*)$/, '$1•••$2') : `•••${digits(s).slice(-3)}`)

async function issueTokens(app: FastifyInstance, req: FastifyRequest, u: UserRow, method: 'password' | 'pin' | 'otp', terminal?: string) {
  let org: typeof organizations.$inferSelect | undefined
  if (u.orgId) {
    org = await db.query.organizations.findFirst({ where: eq(organizations.id, u.orgId) })
    if (!org) throw unauthorized()
    if (org.status === 'suspended') throw forbidden('This business account is suspended. Contact SomBill support.')
  }
  if (u.status === 'disabled') throw forbidden('Account disabled')
  const secret = randomToken()
  const [s] = await db.insert(sessions).values({
    userId: u.id, refreshHash: sha256(secret), method, terminal: terminal ?? null, userAgent: req.headers['user-agent'] ?? null, ip: req.ip,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 864e5),
  }).returning()
  await db.update(users).set({ lastLoginAt: new Date(), failedAttempts: 0, lockedUntil: null }).where(eq(users.id, u.id))
  const ctx: AuthCtx = {
    userId: u.id, orgId: u.orgId ?? '', role: u.role as Role, branchId: u.branchId, name: u.name, sessionId: s!.id,
    perms: effectivePerms(u.role as Role, u.permissions), limits: effectiveLimits(u.role as Role, u.limits),
  }
  await logActivity(db, { orgId: u.orgId, userId: u.id, action: `Logged in (${method})`, module: 'Auth', ip: req.ip, device: req.headers['user-agent']?.slice(0, 120) })
  return {
    accessToken: signAccess(app, ctx),
    refreshToken: `${s!.id}.${secret}`,
    expiresIn: env.ACCESS_TOKEN_TTL,
    user: publicUser(u, ctx),
    organization: org ? { id: org.id, name: org.name, slug: org.slug, plan: org.planId, status: org.status, baseCurrency: org.baseCurrency, secondCurrency: org.secondCurrency, fxRate: org.fxRate, logoUrl: org.logoUrl, tin: org.tin, receiptFooter: org.receiptFooter, subscriptionExpiresAt: org.subscriptionExpiresAt, graceDays: org.graceDays, enabledModules: org.enabledModules } : null,
    home: ROLE_HOME[u.role as Role],
  }
}
const publicUser = (u: UserRow, ctx?: Pick<AuthCtx, 'perms' | 'limits'>) => ({
  id: u.id, code: u.code, name: u.name, email: u.email, phone: u.phone, avatarUrl: u.avatarUrl, role: u.role, title: u.title, branchId: u.branchId, locale: u.locale, hue: u.hue,
  twoFactor: u.twoFactor, permissions: ctx?.perms ?? effectivePerms(u.role as Role, u.permissions), limits: ctx?.limits ?? effectiveLimits(u.role as Role, u.limits),
})

async function failLogin(u: UserRow) {
  const fails = u.failedAttempts + 1
  await db.update(users).set({ failedAttempts: fails, lockedUntil: fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MINUTES * 60e3) : null }).where(eq(users.id, u.id))
}
const assertNotLocked = (u: UserRow) => {
  if (u.lockedUntil && u.lockedUntil > new Date()) throw forbidden(`Too many attempts. Try again after ${u.lockedUntil.toISOString()}`)
}

async function createOtp(u: UserRow | null, destination: string, channel: 'sms' | 'whatsapp' | 'email', purpose: string) {
  const code = otpCode()
  const [row] = await db.insert(otpCodes).values({ userId: u?.id ?? null, destination, channel, purpose, codeHash: sha256(code), expiresAt: new Date(Date.now() + 5 * 60e3) }).returning()
  if (u) await sendOtp(destination, channel, code)
  return { challengeId: row!.id, channel, destination: mask(destination), expiresIn: 300, ...(env.OTP_ECHO && u ? { devCode: code } : {}) }
}

const tokenRes = z.object({ accessToken: z.string(), refreshToken: z.string() }).passthrough()

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  const T = { tags: ['Auth'], security: [] }
  const strict = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }

  app.post('/login', { ...strict, schema: { ...T, summary: 'Email + password login (all dashboards). Returns tokens or an MFA challenge.', body: z.object({ email: z.string().email(), password: z.string().min(1) }) } }, async (req) => {
    const u = await db.query.users.findFirst({ where: sql`lower(${users.email}) = lower(${req.body.email})` })
    if (!u) throw unauthorized('Wrong email or password')
    assertNotLocked(u)
    if (!(await verifySecret(req.body.password, u.passwordHash))) { await failLogin(u); throw unauthorized('Wrong email or password') }
    if (u.twoFactor && u.phone) return { mfaRequired: true, ...(await createOtp(u, u.phone, 'sms', 'mfa')) }
    return issueTokens(app, req, u, 'password')
  })

  app.post('/pin', { ...strict, schema: { ...T, summary: 'POS PIN login on a registered terminal (Cashier / Sales).', body: z.object({ org: z.string().describe('organization slug'), branch: z.string().describe('branch code or id'), pin: z.string().regex(/^\d{4,6}$/), terminal: z.string().optional() }) } }, async (req) => {
    const org = await db.query.organizations.findFirst({ where: eq(organizations.slug, req.body.org) })
    if (!org) throw notFound('Organization')
    const br = await db.query.branches.findFirst({ where: and(eq(branches.orgId, org.id), sql`(${branches.code} = ${req.body.branch} or ${branches.id}::text = ${req.body.branch})`) })
    if (!br) throw notFound('Branch')
    const staff = await db.select().from(users).where(and(eq(users.orgId, org.id), eq(users.branchId, br.id), eq(users.status, 'active'), sql`${users.pinHash} is not null`))
    for (const u of staff) {
      if (u.lockedUntil && u.lockedUntil > new Date()) continue
      if (await verifySecret(req.body.pin, u.pinHash)) return issueTokens(app, req, u, 'pin', req.body.terminal)
    }
    throw unauthorized('Wrong PIN')
  })

  app.post('/otp/request', { ...strict, schema: { ...T, summary: 'Passwordless login: send a 6-digit code by SMS / WhatsApp / email.', body: z.object({ phone: z.string().optional(), email: z.string().email().optional(), channel: z.enum(['sms', 'whatsapp', 'email']).default('sms') }).refine((b) => b.phone || b.email, 'phone or email required') } }, async (req) => {
    const { phone, email, channel } = req.body
    const u = phone
      ? await db.query.users.findFirst({ where: and(sql`regexp_replace(${users.phone}, '[^0-9]', '', 'g') = ${digits(phone)}`, eq(users.status, 'active')) })
      : await db.query.users.findFirst({ where: and(sql`lower(${users.email}) = lower(${email!})`, eq(users.status, 'active')) })
    // Always answer the same way so the endpoint can't be used to discover accounts.
    return createOtp(u ?? null, (phone ?? email)!, email && !phone ? 'email' : channel, 'login')
  })

  app.post('/otp/verify', { ...strict, schema: { ...T, summary: 'Verify an OTP (login or MFA step) and receive tokens.', body: z.object({ challengeId: z.string().uuid(), code: z.string().regex(/^\d{6}$/) }) } }, async (req) => {
    const c = await db.query.otpCodes.findFirst({ where: and(eq(otpCodes.id, req.body.challengeId), isNull(otpCodes.consumedAt), gt(otpCodes.expiresAt, new Date())) })
    if (!c || !c.userId || c.attempts >= 5) throw unauthorized('Code expired or invalid')
    if (c.codeHash !== sha256(req.body.code)) {
      await db.update(otpCodes).set({ attempts: c.attempts + 1 }).where(eq(otpCodes.id, c.id))
      throw unauthorized('Wrong code')
    }
    await db.update(otpCodes).set({ consumedAt: new Date() }).where(eq(otpCodes.id, c.id))
    const u = await db.query.users.findFirst({ where: eq(users.id, c.userId) })
    if (!u) throw unauthorized()
    return issueTokens(app, req, u, c.purpose === 'mfa' ? 'password' : 'otp')
  })

  app.post('/refresh', { schema: { ...T, summary: 'Rotate the refresh token and get a new access token.', body: z.object({ refreshToken: z.string() }), response: { 200: tokenRes } } }, async (req) => {
    const [sid, secret] = req.body.refreshToken.split('.')
    if (!sid || !secret || !z.string().uuid().safeParse(sid).success) throw unauthorized('Invalid refresh token')
    const s = await db.query.sessions.findFirst({ where: and(eq(sessions.id, sid), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())) })
    if (!s || s.refreshHash !== sha256(secret)) {
      if (s) await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, s.id)) // reuse detected → kill session
      throw unauthorized('Invalid refresh token')
    }
    await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, s.id))
    const u = await db.query.users.findFirst({ where: eq(users.id, s.userId) })
    if (!u) throw unauthorized()
    return issueTokens(app, req, u, s.method as 'password', s.terminal ?? undefined)
  })

  app.post('/logout', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Revoke the current session.' } }, async (req) => {
    await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, req.auth.sessionId))
    return { ok: true }
  })

  app.post('/sessions/revoke-others', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Revoke all other active sessions for the current user.' } }, async (req) => {
    const revoked = await db.update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, req.auth.userId), isNull(sessions.revokedAt), sql`${sessions.id} <> ${req.auth.sessionId}`))
      .returning({ id: sessions.id })
    await logActivity(db, { orgId: req.auth.orgId || null, userId: req.auth.userId, action: `Revoked ${revoked.length} other active sessions`, module: 'Auth', severity: 'warning', ip: req.ip })
    return { ok: true, revoked: revoked.length }
  })

  app.get('/me', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Current user, organization, branch, permissions and limits.' } }, async (req) => {
    const u = await db.query.users.findFirst({ where: eq(users.id, req.auth.userId) })
    if (!u) throw unauthorized()
    const org = u.orgId ? await db.query.organizations.findFirst({ where: eq(organizations.id, u.orgId) }) : null
    const br = u.branchId ? await db.query.branches.findFirst({ where: eq(branches.id, u.branchId) }) : null
    return { user: publicUser(u), organization: org, branch: br, home: ROLE_HOME[u.role as Role] }
  })

  app.patch('/me', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Update own profile (including avatarUrl photo upload).', body: z.object({ name: z.string().min(2).optional(), phone: z.string().optional(), avatarUrl: z.string().nullable().optional(), locale: z.enum(['so', 'en']).optional(), twoFactor: z.boolean().optional() }) } }, async (req) => {
    const [u] = await db.update(users).set(req.body).where(eq(users.id, req.auth.userId)).returning()
    return { user: publicUser(u!) }
  })

  app.post('/me/password', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Change own password.', body: z.object({ current: z.string(), next: z.string().min(8) }) } }, async (req) => {
    const u = await db.query.users.findFirst({ where: eq(users.id, req.auth.userId) })
    if (!u || !(await verifySecret(req.body.current, u.passwordHash))) throw badRequest('wrong_password', 'Current password is wrong')
    await db.update(users).set({ passwordHash: await hashSecret(req.body.next) }).where(eq(users.id, u.id))
    await db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.userId, u.id), sql`${sessions.id} <> ${req.auth.sessionId}`))
    return { ok: true }
  })

  app.post('/me/pin', { onRequest: [app.authenticate], schema: { tags: ['Auth'], summary: 'Set own POS PIN (4–6 digits).', body: z.object({ pin: z.string().regex(/^\d{4,6}$/) }) } }, async (req) => {
    await db.update(users).set({ pinHash: await hashSecret(req.body.pin) }).where(eq(users.id, req.auth.userId))
    return { ok: true }
  })

  /** 8-digit Email Recovery OTP request (for ResetPassword flow). */
  app.post('/recovery/request', { ...strict, schema: { ...T, summary: 'Request an 8-digit password recovery OTP via email.', body: z.object({ email: z.string().email() }) } }, async (req) => {
    const u = await db.query.users.findFirst({ where: and(sql`lower(${users.email}) = lower(${req.body.email})`, eq(users.status, 'active')) })
    const code = String(Math.floor(10000000 + Math.random() * 90000000))
    const [row] = await db.insert(otpCodes).values({
      userId: u?.id ?? null,
      destination: req.body.email.toLowerCase(),
      channel: 'email',
      purpose: 'recovery',
      codeHash: sha256(code),
      expiresAt: new Date(Date.now() + 10 * 60e3),
    }).returning()
    if (u) await sendOtp(req.body.email, 'email', code)
    return {
      challengeId: row!.id,
      email: req.body.email.toLowerCase(),
      maskedEmail: mask(req.body.email),
      expiresIn: 600,
      ...(env.OTP_ECHO && u ? { devCode: code } : {}),
    }
  })

  /** Verify 8-digit Recovery OTP and set a new password. */
  app.post('/recovery/reset', { ...strict, schema: { ...T, summary: 'Verify 8-digit recovery OTP and update password.', body: z.object({ challengeId: z.string().uuid(), code: z.string().regex(/^\d{8}$/), newPassword: z.string().min(8) }) } }, async (req) => {
    const c = await db.query.otpCodes.findFirst({ where: and(eq(otpCodes.id, req.body.challengeId), eq(otpCodes.purpose, 'recovery'), isNull(otpCodes.consumedAt), gt(otpCodes.expiresAt, new Date())) })
    if (!c || !c.userId || c.attempts >= 5) throw unauthorized('Recovery code expired or invalid')
    if (c.codeHash !== sha256(req.body.code)) {
      await db.update(otpCodes).set({ attempts: c.attempts + 1 }).where(eq(otpCodes.id, c.id))
      throw unauthorized('Wrong 8-digit recovery code')
    }
    await db.update(otpCodes).set({ consumedAt: new Date() }).where(eq(otpCodes.id, c.id))
    const u = await db.query.users.findFirst({ where: eq(users.id, c.userId) })
    if (!u) throw unauthorized()
    await db.update(users).set({ passwordHash: await hashSecret(req.body.newPassword), failedAttempts: 0, lockedUntil: null }).where(eq(users.id, u.id))
    await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.userId, u.id))
    await logActivity(db, { orgId: u.orgId, userId: u.id, action: 'Password reset via 8-digit recovery OTP', module: 'Auth', severity: 'warning', ip: req.ip })
    return { ok: true, email: u.email }
  })

  /** Verify current user's password or POS PIN to unlock IdleLockGuard. */
  app.post('/verify-unlock', { onRequest: [app.authenticate], ...strict, schema: { tags: ['Auth'], summary: 'Verify password or PIN to unlock an idle screen.', body: z.object({ secret: z.string().min(4) }) } }, async (req) => {
    const u = await db.query.users.findFirst({ where: eq(users.id, req.auth.userId) })
    if (!u || u.status === 'disabled') throw unauthorized('Account unavailable')
    const okPassword = await verifySecret(req.body.secret, u.passwordHash)
    const okPin = u.pinHash ? await verifySecret(req.body.secret, u.pinHash) : false
    if (!okPassword && !okPin) throw unauthorized('Wrong password or PIN')
    return { ok: true }
  })

  /** Manager override: a supervisor types their PIN on the cashier's terminal. */
  app.post('/override', { onRequest: [app.authenticate], ...strict, schema: { tags: ['Auth'], summary: 'Manager PIN override → short-lived override token (discounts above limit, voids, price changes at POS).', body: z.object({ pin: z.string().regex(/^\d{4,6}$/), action: z.string() }) } }, async (req) => {
    const managers = await db.select().from(users).where(and(eq(users.orgId, req.auth.orgId), eq(users.status, 'active'), sql`${users.role} in ('owner','manager')`, sql`${users.pinHash} is not null`))
    for (const m of managers) {
      if (await verifySecret(req.body.pin, m.pinHash)) {
        const token = app.jwt.sign({ sub: m.id, org: req.auth.orgId, role: m.role as Role, br: m.branchId, perms: [], lim: {}, sid: req.auth.sessionId, name: m.name, typ: 'override' }, { expiresIn: '2m' })
        await logActivity(db, { orgId: req.auth.orgId, userId: m.id, action: `Manager override: ${req.body.action}`, module: 'POS', target: req.auth.name, severity: 'warning', ip: req.ip })
        return { overrideToken: token, approvedBy: { id: m.id, name: m.name } }
      }
    }
    throw unauthorized('Wrong manager PIN')
  })
}

/** Validate an override token from POST /auth/override. Returns the approving manager's id. */
export function verifyOverride(app: FastifyInstance, token: string | undefined, orgId: string): string | null {
  if (!token) return null
  try {
    const p = app.jwt.verify<{ sub: string; org: string; typ: string }>(token)
    return p.typ === 'override' && p.org === orgId ? p.sub : null
  } catch {
    return null
  }
}
