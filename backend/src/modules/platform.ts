/** Super Admin (SomBill platform) API: tenants, plans, subscription billing, inquiries, audit. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, ilike, or, sql, count, sum } from 'drizzle-orm'
import { db } from '../db/index.js'
import { activityLogs, branches, inquiries, organizations, plans, products, subscriptionInvoices, users } from '../db/schema.js'
import { notFound } from '../lib/errors.js'
import { hashSecret } from '../lib/crypto.js'
import { logActivity } from '../lib/notify.js'
import { provisionOrganization } from '../lib/provision.js'
import { paginate } from '../lib/util.js'
import { superAdmin } from '../plugins/auth.js'

const page = { page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }

export const platformRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  app.addHook('preHandler', superAdmin)
  const T = { tags: ['Platform'] }

  app.get('/overview', { schema: { ...T, summary: 'Super Admin dashboard KPIs: tenants, MRR/ARR, plans mix, signups, inquiries.' } }, async () => {
    const byStatus = await db.select({ status: organizations.status, n: count() }).from(organizations).groupBy(organizations.status)
    const byPlan = await db.select({ plan: organizations.planId, n: count(), mrr: sum(organizations.mrr) }).from(organizations).groupBy(organizations.planId)
    const signups = await db.select({ month: sql<string>`to_char(${organizations.createdAt}, 'YYYY-MM')`, n: count() }).from(organizations).groupBy(sql`1`).orderBy(sql`1`)
    const inv = await db.select({ status: subscriptionInvoices.status, n: count(), amount: sum(subscriptionInvoices.amount) }).from(subscriptionInvoices).groupBy(subscriptionInvoices.status)
    const leads = await db.select({ stage: inquiries.stage, n: count() }).from(inquiries).groupBy(inquiries.stage)
    const mrr = byPlan.reduce((a, p) => a + Number(p.mrr ?? 0), 0)
    return { tenants: Object.fromEntries(byStatus.map((s) => [s.status, s.n])), mrr, arr: mrr * 12, plans: byPlan.map((p) => ({ ...p, mrr: Number(p.mrr ?? 0) })), signups, invoices: inv.map((i) => ({ ...i, amount: Number(i.amount ?? 0) })), inquiries: Object.fromEntries(leads.map((l) => [l.stage, l.n])) }
  })

  app.get('/tenants', { schema: { ...T, summary: 'List tenants.', querystring: z.object({ q: z.string().optional(), status: z.enum(['active', 'trial', 'suspended', 'pending']).optional(), plan: z.string().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const where = and(
      req.query.q ? or(ilike(organizations.name, `%${req.query.q}%`), ilike(organizations.code, `%${req.query.q}%`), ilike(organizations.city, `%${req.query.q}%`)) : undefined,
      req.query.status ? eq(organizations.status, req.query.status) : undefined, req.query.plan ? eq(organizations.planId, req.query.plan) : undefined,
    )
    const [{ total }] = (await db.select({ total: count() }).from(organizations).where(where)) as [{ total: number }]
    const rows = await db.select({
      org: organizations,
      users: sql<number>`(select count(*)::int from ${users} where ${users.orgId} = ${organizations.id})`,
      branches: sql<number>`(select count(*)::int from ${branches} where ${branches.orgId} = ${organizations.id})`,
      products: sql<number>`(select count(*)::int from ${products} where ${products.orgId} = ${organizations.id})`,
    }).from(organizations).where(where).orderBy(desc(organizations.createdAt)).limit(limit).offset(offset)
    return {
      ...pg, total, items: rows.map(({ org, ...c }) => {
        const stats = (org.settings.stats ?? {}) as Record<string, number>
        return { ...org, users: c.users > 1 ? c.users : stats.users ?? c.users, branches: c.branches > 1 ? c.branches : stats.branches ?? c.branches, products: c.products || stats.products || 0 }
      }),
    }
  })

  app.get('/tenants/:id', { schema: { ...T, summary: 'Tenant detail with owner, branches and billing history.', params: z.object({ id: z.string().uuid() }) } }, async (req) => {
    const org = await db.query.organizations.findFirst({ where: eq(organizations.id, req.params.id) })
    if (!org) throw notFound('Tenant')
    const owner = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, lastLoginAt: users.lastLoginAt }).from(users).where(and(eq(users.orgId, org.id), eq(users.role, 'owner'))).limit(1)
    const brs = await db.select().from(branches).where(eq(branches.orgId, org.id))
    const bills = await db.select().from(subscriptionInvoices).where(eq(subscriptionInvoices.orgId, org.id)).orderBy(desc(subscriptionInvoices.issuedOn))
    return { ...org, owner: owner[0] ?? null, branches: brs, invoices: bills }
  })

  app.post('/tenants', { schema: { ...T, summary: 'Create a tenant manually (sales-assisted onboarding).', body: z.object({
    name: z.string().min(2), industry: z.string().default('Retail'), city: z.string(), plan: z.enum(['starter', 'pro', 'enterprise']),
    ownerName: z.string(), ownerEmail: z.string().email(), ownerPhone: z.string(), tempPassword: z.string().min(8), status: z.enum(['trial', 'active']).default('trial'),
  }) } }, async (req, reply) => {
    const b = req.body
    const out = await db.transaction((tx) => provisionOrganization(tx, { name: b.name, industry: b.industry, city: b.city, planId: b.plan, status: b.status, owner: { name: b.ownerName, email: b.ownerEmail, phone: b.ownerPhone, password: b.tempPassword } }))
    await logActivity(db, { orgId: null, userId: req.auth.userId, action: 'tenant.created', module: 'Tenants', target: out.organization.name })
    reply.code(201)
    return out.organization
  })

  /** 1-Click Multi-Branch Business Group Provisioning: Organization + Owner HQ + N Branches + N Branch Managers. */
  app.post('/tenants/group', {
    schema: {
      ...T,
      summary: '1-Click Multi-Branch Business Group Provisioning (Company + Owner HQ + multiple branches & branch managers).',
      body: z.object({
        name: z.string().min(2),
        industry: z.string().default('Retail'),
        city: z.string().min(2),
        plan: z.enum(['starter', 'pro', 'enterprise']).default('enterprise'),
        status: z.enum(['trial', 'active']).default('active'),
        logoUrl: z.string().nullable().optional(),
        tin: z.string().nullable().optional(),
        ownerName: z.string().min(2),
        ownerEmail: z.string().email(),
        ownerPhone: z.string().min(5),
        tempPassword: z.string().min(8).default('SomBill@2026'),
        branches: z.array(z.object({
          name: z.string().min(2),
          code: z.string().min(2).max(20),
          city: z.string().optional(),
          isWarehouse: z.boolean().default(false),
          managerName: z.string().min(2),
          managerEmail: z.string().email(),
          managerPhone: z.string().optional(),
        })).min(1).max(20),
      }),
    },
  }, async (req, reply) => {
    const b = req.body
    const result = await db.transaction(async (tx) => {
      const out = await provisionOrganization(tx, {
        name: b.name,
        industry: b.industry,
        city: b.city,
        planId: b.plan,
        status: b.status,
        owner: { name: b.ownerName, email: b.ownerEmail, phone: b.ownerPhone, password: b.tempPassword },
      })
      if (b.logoUrl || b.tin) {
        await tx.update(organizations).set({ logoUrl: b.logoUrl ?? null, tin: b.tin ?? null }).where(eq(organizations.id, out.organization.id))
      }
      const pwHash = await hashSecret(b.tempPassword)
      const createdBranches: Array<{ id: string; name: string; code: string; managerEmail: string }> = []
      for (let i = 0; i < b.branches.length; i++) {
        const br = b.branches[i]!
        const cleanCode = br.code.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 20) || `br-${i + 1}`
        let branchRow = i === 0 ? out.branch : undefined
        if (i === 0 && branchRow) {
          const [updated] = await tx.update(branches).set({ name: br.name, city: br.city || b.city, isWarehouse: br.isWarehouse }).where(eq(branches.id, branchRow.id)).returning()
          branchRow = updated!
        } else {
          const [inserted] = await tx.insert(branches).values({
            orgId: out.organization.id,
            code: cleanCode === 'hq' ? `br-${i + 1}` : cleanCode,
            name: br.name,
            city: br.city || b.city,
            isWarehouse: br.isWarehouse,
            isMain: false,
            status: 'open',
            openedOn: new Date().toISOString().slice(0, 10),
          }).returning()
          branchRow = inserted!
        }
        await tx.insert(users).values({
          orgId: out.organization.id,
          branchId: branchRow.id,
          code: `MGR-${String(i + 1).padStart(2, '0')}`,
          name: br.managerName,
          email: br.managerEmail.toLowerCase(),
          phone: br.managerPhone ?? null,
          role: 'manager',
          title: `${br.name} Manager`,
          passwordHash: pwHash,
          status: 'active',
          joinedOn: new Date().toISOString().slice(0, 10),
        })
        createdBranches.push({ id: branchRow.id, name: branchRow.name, code: branchRow.code, managerEmail: br.managerEmail.toLowerCase() })
      }
      return { organization: out.organization, ownerEmail: b.ownerEmail.toLowerCase(), branches: createdBranches }
    })
    await logActivity(db, {
      orgId: null,
      userId: req.auth.userId,
      action: 'tenant.group_provisioned',
      module: 'Tenants',
      target: `${b.name} (${result.branches.length} branches)`,
      severity: 'info',
    })
    reply.code(201)
    return result
  })

  app.patch('/tenants/:id', { schema: { ...T, summary: 'Change plan / status (activate, suspend, reactivate).', params: z.object({ id: z.string().uuid() }), body: z.object({ status: z.enum(['active', 'trial', 'suspended', 'pending']).optional(), planId: z.enum(['starter', 'pro', 'enterprise']).optional(), health: z.number().int().min(0).max(100).optional() }) } }, async (req) => {
    const patch: Partial<typeof organizations.$inferInsert> = { ...req.body }
    if (req.body.planId || req.body.status) {
      const cur = await db.query.organizations.findFirst({ where: eq(organizations.id, req.params.id) })
      if (!cur) throw notFound('Tenant')
      const plan = await db.query.plans.findFirst({ where: eq(plans.id, req.body.planId ?? cur.planId) })
      const status = req.body.status ?? cur.status
      patch.mrr = status === 'active' ? (cur.billingCycle === 'yearly' ? Math.round(plan!.yearly / 12) : plan!.monthly) : 0
    }
    const [row] = await db.update(organizations).set(patch).where(eq(organizations.id, req.params.id)).returning()
    if (!row) throw notFound('Tenant')
    await logActivity(db, { orgId: null, userId: req.auth.userId, action: `tenant.${req.body.status === 'suspended' ? 'suspended' : 'updated'}`, module: 'Tenants', target: row.name, severity: req.body.status === 'suspended' ? 'critical' : 'info', meta: req.body })
    return row
  })

  /** 1-Click Subscription Renew (+30d / +90d / +1yr) + unlock tenant. */
  app.post('/tenants/:id/renew', {
    schema: {
      ...T,
      summary: 'Extend tenant subscription expiry by +30d, +90d, or +365d and activate.',
      params: z.object({ id: z.string().uuid() }),
      body: z.object({ days: z.number().int().min(1).max(1095).default(30), graceDays: z.number().int().min(0).max(30).optional() }),
    },
  }, async (req) => {
    const cur = await db.query.organizations.findFirst({ where: eq(organizations.id, req.params.id) })
    if (!cur) throw notFound('Tenant')
    const base = cur.subscriptionExpiresAt && cur.subscriptionExpiresAt > new Date() ? cur.subscriptionExpiresAt : new Date()
    const nextExpiry = new Date(base.getTime() + req.body.days * 86400_000)
    const [row] = await db.update(organizations).set({
      subscriptionExpiresAt: nextExpiry,
      status: 'active',
      ...(req.body.graceDays !== undefined ? { graceDays: req.body.graceDays } : {}),
    }).where(eq(organizations.id, cur.id)).returning()
    await logActivity(db, {
      orgId: cur.id,
      userId: req.auth.userId,
      action: `tenant.renewed (+${req.body.days}d)`,
      module: 'Subscriptions',
      target: cur.name,
      severity: 'info',
      meta: { days: req.body.days, nextExpiry: nextExpiry.toISOString() },
    })
    return row
  })

  /** Per-Tenant Module Switches (POS, Accounting, HR, Warehouse, Sales, SomBill AI ON/OFF). */
  app.patch('/tenants/:id/modules', {
    schema: {
      ...T,
      summary: 'Toggle enabled ERP & SomBill AI modules per tenant.',
      params: z.object({ id: z.string().uuid() }),
      body: z.object({
        pos: z.boolean().optional(),
        accounting: z.boolean().optional(),
        hr: z.boolean().optional(),
        warehouse: z.boolean().optional(),
        sales: z.boolean().optional(),
        ai: z.boolean().optional(),
      }),
    },
  }, async (req) => {
    const cur = await db.query.organizations.findFirst({ where: eq(organizations.id, req.params.id) })
    if (!cur) throw notFound('Tenant')
    const merged = {
      pos: true,
      accounting: true,
      hr: true,
      warehouse: true,
      sales: true,
      ai: true,
      ...(cur.enabledModules ?? {}),
      ...req.body,
    }
    const [row] = await db.update(organizations).set({ enabledModules: merged }).where(eq(organizations.id, cur.id)).returning()
    await logActivity(db, {
      orgId: cur.id,
      userId: req.auth.userId,
      action: 'tenant.modules_updated',
      module: 'Tenants',
      target: cur.name,
      severity: 'info',
      meta: merged,
    })
    return row
  })

  app.get('/plans', { schema: { ...T, summary: 'Subscription plans with subscriber counts.' } }, async () => {
    const rows = await db.select({ plan: plans, subscribers: sql<number>`(select count(*)::int from ${organizations} where ${organizations.planId} = ${plans.id})` }).from(plans).orderBy(plans.monthly)
    return rows.map((r) => ({ ...r.plan, subscribers: r.subscribers }))
  })
  app.patch('/plans/:id', { schema: { ...T, summary: 'Edit a plan.', params: z.object({ id: z.string() }), body: z.object({ name: z.string().optional(), tagline: z.string().optional(), monthly: z.number().optional(), yearly: z.number().optional(), features: z.array(z.string()).optional(), active: z.boolean().optional() }) } }, async (req) => {
    const [row] = await db.update(plans).set(req.body).where(eq(plans.id, req.params.id)).returning()
    if (!row) throw notFound('Plan')
    return row
  })

  app.get('/invoices', { schema: { ...T, summary: 'Subscription invoices.', querystring: z.object({ status: z.string().optional(), orgId: z.string().uuid().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const where = and(req.query.status ? eq(subscriptionInvoices.status, req.query.status) : undefined, req.query.orgId ? eq(subscriptionInvoices.orgId, req.query.orgId) : undefined)
    const items = await db.select({ inv: subscriptionInvoices, tenant: organizations.name }).from(subscriptionInvoices).innerJoin(organizations, eq(organizations.id, subscriptionInvoices.orgId)).where(where).orderBy(desc(subscriptionInvoices.issuedOn)).limit(limit).offset(offset)
    return { ...pg, items: items.map((i) => ({ ...i.inv, tenant: i.tenant })) }
  })
  app.patch('/invoices/:id', { schema: { ...T, summary: 'Mark invoice paid / refunded.', params: z.object({ id: z.string().uuid() }), body: z.object({ status: z.enum(['paid', 'pending', 'overdue', 'refunded']), method: z.string().optional() }) } }, async (req) => {
    const [row] = await db.update(subscriptionInvoices).set(req.body).where(eq(subscriptionInvoices.id, req.params.id)).returning()
    if (!row) throw notFound('Invoice')
    return row
  })

  app.get('/inquiries', { schema: { ...T, summary: 'Website leads (kanban).', querystring: z.object({ stage: z.string().optional() }) } }, async (req) =>
    db.select().from(inquiries).where(req.query.stage ? eq(inquiries.stage, req.query.stage) : undefined).orderBy(desc(inquiries.createdAt)))
  app.patch('/inquiries/:id', { schema: { ...T, summary: 'Move a lead between stages.', params: z.object({ id: z.string().uuid() }), body: z.object({ stage: z.enum(['new', 'contacted', 'demo', 'won', 'lost']), value: z.number().optional() }) } }, async (req) => {
    const [row] = await db.update(inquiries).set(req.body).where(eq(inquiries.id, req.params.id)).returning()
    if (!row) throw notFound('Inquiry')
    return row
  })

  /** Approval-Only Onboarding: 1-click approve lead and provision Organization + Owner in Supabase. */
  app.post('/inquiries/:id/approve', {
    schema: {
      ...T,
      summary: 'Approve a website onboarding inquiry and provision a new tenant + owner account.',
      params: z.object({ id: z.string().uuid() }),
      body: z.object({
        plan: z.enum(['starter', 'pro', 'enterprise']).default('pro'),
        status: z.enum(['trial', 'active']).default('trial'),
        tempPassword: z.string().min(8).default('SomBill@2026'),
      }).optional(),
    },
  }, async (req, reply) => {
    const lead = await db.query.inquiries.findFirst({ where: eq(inquiries.id, req.params.id) })
    if (!lead) throw notFound('Inquiry')
    const opts = req.body ?? { plan: 'pro' as const, status: 'trial' as const, tempPassword: 'SomBill@2026' }
    const out = await db.transaction((tx) =>
      provisionOrganization(tx, {
        name: lead.company,
        industry: 'Retail',
        city: lead.city || 'Hargeisa',
        planId: opts.plan,
        status: opts.status,
        owner: { name: lead.name, email: lead.email ?? `owner-${Date.now()}@sombill.so`, phone: lead.phone, password: opts.tempPassword },
      }),
    )
    await db.update(inquiries).set({ stage: 'won' }).where(eq(inquiries.id, lead.id))
    await logActivity(db, {
      orgId: null,
      userId: req.auth.userId,
      action: 'inquiry.approved_and_provisioned',
      module: 'Inquiries',
      target: `${lead.company} (${lead.email ?? lead.phone})`,
      severity: 'info',
    })
    reply.code(201)
    return { organization: out.organization, owner: { email: lead.email ?? lead.phone, tempPassword: opts.tempPassword } }
  })

  app.get('/audit', { schema: { ...T, summary: 'Platform-wide audit log.', querystring: z.object({ severity: z.string().optional(), orgId: z.string().uuid().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const items = await db.select({ log: activityLogs, user: users.name, tenant: organizations.name }).from(activityLogs)
      .leftJoin(users, eq(users.id, activityLogs.userId)).leftJoin(organizations, eq(organizations.id, activityLogs.orgId))
      .where(and(req.query.severity ? eq(activityLogs.severity, req.query.severity) : undefined, req.query.orgId ? eq(activityLogs.orgId, req.query.orgId) : undefined))
      .orderBy(desc(activityLogs.createdAt)).limit(limit).offset(offset)
    return { ...pg, items: items.map((i) => ({ ...i.log, user: i.user, tenant: i.tenant })) }
  })
}
