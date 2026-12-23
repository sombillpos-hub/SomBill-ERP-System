/** Organization settings, branches, staff (users + permissions), activity log. */
import { assertWithinLimit } from '../lib/billing.js'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { activityLogs, branches, organizations, sessions, users } from '../db/schema.js'
import { hashSecret } from '../lib/crypto.js'
import { badRequest, notFound } from '../lib/errors.js'
import { logActivity } from '../lib/notify.js'
import { effectiveLimits, effectivePerms, PERMISSIONS, ROLE_LIMITS, ROLE_PERMS, type Role } from '../lib/rbac.js'
import { paginate } from '../lib/util.js'
import { can } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const tenantRoles = ['owner', 'manager', 'cashier', 'accountant', 'inventory', 'sales'] as const

export const orgRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Organization'] }

  app.get('/organization', { preHandler: can(), schema: { ...T, summary: 'Current business profile & settings.' } }, async (req) =>
    db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId) }))

  app.patch('/organization', { preHandler: can('settings'), schema: { ...T, summary: 'Update business profile, branding (logoUrl, tin, receiptFooter), currency, tax, receipt & WhatsApp settings.', body: z.object({
    name: z.string().min(2).optional(), legalName: z.string().optional(), phone: z.string().optional(), email: z.string().email().optional(), city: z.string().optional(),
    logoUrl: z.string().nullable().optional(), tin: z.string().nullable().optional(), receiptFooter: z.string().nullable().optional(),
    baseCurrency: z.enum(['USD', 'SOS', 'SLSH']).optional(), secondCurrency: z.enum(['USD', 'SOS', 'SLSH']).nullable().optional(), fxRate: z.number().positive().optional(), taxRate: z.number().min(0).max(1).optional(),
    settings: z.record(z.string(), z.unknown()).optional(), setupCompleted: z.boolean().optional(),
  }) } }, async (req) => {
    const { setupCompleted, settings, ...rest } = req.body
    const cur = await db.query.organizations.findFirst({ where: eq(organizations.id, req.auth.orgId) })
    const [row] = await db.update(organizations).set({ ...rest, ...(settings ? { settings: { ...cur!.settings, ...settings } } : {}), ...(setupCompleted ? { setupCompletedAt: new Date() } : {}) })
      .where(eq(organizations.id, req.auth.orgId)).returning()
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Updated settings', module: 'Settings', severity: 'warning' })
    return row
  })

  /* ───────── branches ───────── */
  app.get('/branches', { preHandler: can(), schema: { ...T, summary: 'Branches & warehouses with month-to-date revenue and stock value.' } }, async (req) => {
    return db.execute(sql`
      select b.*,
        (select count(*)::int from users u where u.branch_id = b.id and u.status = 'active') as staff,
        (select coalesce(sum(s.total),0)::float from sales s where s.branch_id = b.id and s.status <> 'void' and s.created_at >= date_trunc('month', now())) as revenue_mtd,
        (select coalesce(sum(sl.qty * p.cost),0)::float from stock_levels sl join variants v on v.id = sl.variant_id join products p on p.id = v.product_id where sl.branch_id = b.id) as stock_value,
        (select u.name from users u where u.branch_id = b.id and u.role = 'manager' limit 1) as manager
      from branches b where b.org_id = ${req.auth.orgId} order by b.is_warehouse, b.opened_on nulls last`)
  })
  const branchBody = z.object({ code: z.string().regex(/^[a-z0-9-]{2,20}$/), name: z.string().min(2), city: z.string().optional(), phone: z.string().optional(), logoUrl: z.string().nullable().optional(), isWarehouse: z.boolean().default(false), monthlyTarget: z.number().min(0).default(0), status: z.enum(['open', 'closed']).default('open') })
  app.post('/branches', { preHandler: can('branches'), schema: { ...T, summary: 'Create branch / warehouse. 402 plan_limit when the plan + add-ons allow no more branches.', body: branchBody } }, async (req, reply) => {
    await assertWithinLimit(db, req.auth.orgId, 'branches')
    const [row] = await db.insert(branches).values({ ...req.body, orgId: req.auth.orgId, openedOn: new Date().toISOString().slice(0, 10) }).returning()
    reply.code(201)
    return row
  })
  app.patch('/branches/:id', { preHandler: can('branches'), schema: { ...T, summary: 'Update branch.', params: uuidP, body: branchBody.partial() } }, async (req) => {
    const [row] = await db.update(branches).set(req.body).where(and(eq(branches.id, req.params.id), eq(branches.orgId, req.auth.orgId))).returning()
    if (!row) throw notFound('Branch')
    return row
  })

  /* ───────── staff ───────── */
  app.get('/roles', { preHandler: can(), schema: { ...T, summary: 'Permission catalogue + role defaults (for the permission matrix UI).' } }, async () => ({ permissions: PERMISSIONS, rolePermissions: ROLE_PERMS, roleLimits: ROLE_LIMITS }))

  const staffSel = { id: users.id, code: users.code, name: users.name, email: users.email, phone: users.phone, role: users.role, title: users.title, branchId: users.branchId, branch: branches.name, salary: users.salary, status: users.status, twoFactor: users.twoFactor, joinedOn: users.joinedOn, lastLoginAt: users.lastLoginAt, permissions: users.permissions, limits: users.limits, hue: users.hue, hasPin: sql<boolean>`${users.pinHash} is not null` }
  app.get('/staff', { preHandler: can('staff', 'payroll'), schema: { ...T, summary: 'Employees.', querystring: z.object({ q: z.string().optional(), role: z.enum(tenantRoles).optional(), branchId: z.string().uuid().optional(), page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }) } }, async (req) => {
    const { limit, offset } = paginate(req.query)
    const rows = await db.select(staffSel).from(users).leftJoin(branches, eq(branches.id, users.branchId))
      .where(and(eq(users.orgId, req.auth.orgId), req.query.role ? eq(users.role, req.query.role) : undefined, req.query.branchId ? eq(users.branchId, req.query.branchId) : undefined,
        req.query.q ? or(ilike(users.name, `%${req.query.q}%`), ilike(users.email, `%${req.query.q}%`), ilike(users.code, `%${req.query.q}%`)) : undefined))
      .orderBy(users.code).limit(limit).offset(offset)
    return rows.map((u) => ({ ...u, effectivePermissions: effectivePerms(u.role as Role, u.permissions), effectiveLimits: effectiveLimits(u.role as Role, u.limits) }))
  })
  const staffBody = z.object({
    name: z.string().min(2), email: z.string().email().optional(), phone: z.string().optional(), role: z.enum(tenantRoles), title: z.string().optional(), code: z.string().optional(),
    branchId: z.string().uuid().nullable().optional(), salary: z.number().min(0).default(0), password: z.string().min(8).optional(), pin: z.string().regex(/^\d{4,6}$/).optional(),
    permissions: z.array(z.enum(PERMISSIONS)).nullable().optional(), limits: z.record(z.string(), z.number()).optional(), status: z.enum(['active', 'on_leave', 'disabled', 'invited']).optional(), twoFactor: z.boolean().optional(),
  })
  app.post('/staff', { preHandler: can('staff'), schema: { ...T, summary: 'Add employee (optionally with password and/or POS PIN).', body: staffBody } }, async (req, reply) => {
    const { password, pin, ...b } = req.body
    if (b.role === 'owner' && req.auth.role !== 'owner') throw badRequest('owner_only', 'Only the owner can add another owner')
    if (b.status !== 'disabled') await assertWithinLimit(db, req.auth.orgId, 'users')
    const [row] = await db.insert(users).values({
      ...b, email: b.email?.toLowerCase(), orgId: req.auth.orgId, passwordHash: password ? await hashSecret(password) : null, pinHash: pin ? await hashSecret(pin) : null,
      joinedOn: new Date().toISOString().slice(0, 10), status: b.status ?? (password || pin ? 'active' : 'invited'),
    }).returning({ id: users.id, name: users.name, role: users.role })
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Added employee', module: 'Staff', target: row!.name })
    reply.code(201)
    return row
  })
  app.patch('/staff/:id', { preHandler: can('staff'), schema: { ...T, summary: 'Edit employee, role, permissions, limits, reset PIN/password, disable.', params: uuidP, body: staffBody.partial() } }, async (req) => {
    const { password, pin, ...b } = req.body
    const patch: Partial<typeof users.$inferInsert> = { ...b, email: b.email?.toLowerCase() }
    if (password) patch.passwordHash = await hashSecret(password)
    if (pin) patch.pinHash = await hashSecret(pin)
    const [row] = await db.update(users).set(patch).where(and(eq(users.id, req.params.id), eq(users.orgId, req.auth.orgId))).returning({ id: users.id, name: users.name, status: users.status })
    if (!row) throw notFound('Employee')
    if (b.status === 'disabled' || b.role || b.permissions !== undefined) await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.userId, row.id))
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Updated employee', module: 'Staff', target: row.name, severity: b.permissions || b.role ? 'warning' : 'info', meta: { fields: Object.keys(req.body) } })
    return row
  })

  /* ───────── activity log ───────── */
  app.get('/activity', { preHandler: can('activity'), schema: { ...T, summary: 'Who did what, when (Manager → Activity Log).', querystring: z.object({ module: z.string().optional(), severity: z.string().optional(), userId: z.string().uuid().optional(), page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const items = await db.select({ log: activityLogs, user: users.name }).from(activityLogs).leftJoin(users, eq(users.id, activityLogs.userId))
      .where(and(eq(activityLogs.orgId, req.auth.orgId), req.query.module ? eq(activityLogs.module, req.query.module) : undefined, req.query.severity ? eq(activityLogs.severity, req.query.severity) : undefined, req.query.userId ? eq(activityLogs.userId, req.query.userId) : undefined))
      .orderBy(desc(activityLogs.createdAt)).limit(limit).offset(offset)
    return { ...pg, items: items.map((i) => ({ ...i.log, user: i.user })) }
  })
}
