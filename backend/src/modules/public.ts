/** Public website API (no auth): store info, inquiries, free-trial registration, online catalog. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, asc, eq, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { brands, categories, inquiries, organizations, plans, products, stockLevels, users, variants } from '../db/schema.js'
import { conflict, notFound } from '../lib/errors.js'
import { notify } from '../lib/notify.js'
import { provisionOrganization } from '../lib/provision.js'

export const BUSINESS_TYPES = ['retail', 'supermarket', 'fashion', 'shoes', 'electronics', 'wholesale', 'pharmacy', 'hardware', 'restaurant', 'other'] as const
const phone = z.string().trim().regex(/^\+?[0-9 ]{7,16}$/)

export const publicRoutes: FastifyPluginAsyncZod = async (app) => {
  const T = { tags: ['Public'], security: [] }
  const limited = { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }

  app.get('/store-info', { schema: { ...T, summary: 'Plans & contact info for the marketing site.' } }, async () => {
    const rows = await db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.monthly))
    return {
      name: 'SomBill ERP', contact: { phone: '+252 61 555 0100', email: 'hello@sombill.so', whatsapp: '+252615550100' }, trial_days: 14,
      plans: rows.map((p) => ({ key: p.id, name: p.name, tagline: p.tagline, price_monthly: p.monthly, price_yearly: p.yearly, limits: p.limits, features: p.features })),
    }
  })

  app.post('/inquiries', { ...limited, schema: { ...T, summary: 'Contact / demo request from the website → Super Admin CRM.', body: z.object({
    name: z.string().trim().min(2), business: z.string().trim().min(2), phone, email: z.string().trim().email(),
    type: z.enum(['demo', 'sales', 'support', 'partnership']), branches: z.string().default('1'), message: z.string().trim().max(1000).optional(), preferred: z.string().optional(), city: z.string().optional(),
  }) } }, async (req) => {
    const b = req.body
    const clean = (s?: string) => s?.replace(/<[^>]*>/g, '') // strip markup
    const [{ n }] = (await db.select({ n: sql<number>`count(*)::int` }).from(inquiries)) as [{ n: number }]
    const [row] = await db.insert(inquiries).values({
      number: `INQ-${3300 + n}`, name: clean(b.name)!, company: clean(b.business)!, phone: b.phone, email: b.email, city: b.city ?? null,
      type: { demo: 'Demo', sales: 'Pricing', support: 'Support', partnership: 'Partnership' }[b.type], source: 'Website', stage: 'new',
      message: clean(b.message) ?? null, branches: Number.parseInt(b.branches) || 1,
    }).returning()
    await notify(db, { orgId: null, kind: 'inquiry', title: 'New website inquiry', body: `${row!.name} · ${row!.company} (${row!.type})`, roles: ['super_admin'] })
    return { id: row!.id, number: row!.number, status: 'new', notified: ['super_admin'], received_at: row!.createdAt }
  })

  app.post('/tenants', { ...limited, schema: { ...T, summary: 'Free-trial signup (website /register + onboarding wizard). Creates org, main branch, owner and chart of accounts.', body: z.object({
    business_name: z.string().trim().min(2), business_type: z.enum(BUSINESS_TYPES), city: z.string().trim().min(2), branches: z.number().int().min(1).max(200),
    owner_name: z.string().trim().min(3), email: z.string().trim().email(), phone, password: z.string().min(8),
    plan: z.enum(['starter', 'pro', 'enterprise']), billing: z.enum(['monthly', 'yearly']), currency: z.enum(['USD', 'SOS']), terms: z.literal(true),
  }) } }, async (req, reply) => {
    const b = req.body
    const exists = await db.query.users.findFirst({ where: sql`lower(${users.email}) = lower(${b.email})` })
    if (exists) throw conflict('email_taken', 'An account with this email already exists')
    const out = await db.transaction(async (tx) => {
      const r = await provisionOrganization(tx, {
        name: b.business_name, industry: b.business_type, city: b.city, planId: b.plan, billingCycle: b.billing, baseCurrency: b.currency,
        owner: { name: b.owner_name, email: b.email, phone: b.phone, password: b.password },
      })
      await notify(tx, { orgId: null, kind: 'tenant', title: 'New tenant signed up', body: `${r.organization.name} · ${b.plan} trial · ${b.city}`, roles: ['super_admin'] })
      return r
    })
    reply.code(201)
    return {
      organization: { id: out.organization.id, name: out.organization.name, slug: out.organization.slug, plan: out.organization.planId, status: out.organization.status, trial_ends: out.organization.trialEndsAt },
      branch: { id: out.branch.id, name: out.branch.name, is_main: true },
      manager: { id: out.owner.id, name: out.owner.name, email: out.owner.email, role: out.owner.role },
      login_url: `https://${out.organization.slug}.sombill.so/login`,
    }
  })

  /** Online store catalog for a tenant (used by the website /collection and the online shop). */
  const catalogQ = z.object({ org: z.string().default('hodan-fashion'), category: z.string().optional(), q: z.string().optional() })
  app.get('/catalog', { schema: { ...T, summary: 'Published products of a store with live in-stock flag.', querystring: catalogQ } }, async (req) => {
    const org = await db.query.organizations.findFirst({ where: eq(organizations.slug, req.query.org) })
    if (!org) throw notFound('Store')
    const rows = await db.select({
      id: products.code, uuid: products.id, name: products.name, price: products.price, emoji: products.emoji, image: products.imageUrl, unit: products.unit,
      category: categories.name, categorySo: categories.nameSo, brand: brands.name,
      stock: sql<number>`coalesce((select sum(${stockLevels.qty}) from ${stockLevels} join ${variants} v on v.id = ${stockLevels.variantId} where v.product_id = ${products.id}), 0)::int`,
    }).from(products).leftJoin(categories, eq(categories.id, products.categoryId)).leftJoin(brands, eq(brands.id, products.brandId))
      .where(and(eq(products.orgId, org.id), eq(products.status, 'active'), eq(products.publishedOnline, true),
        req.query.category ? eq(categories.code, req.query.category) : undefined, req.query.q ? sql`${products.name} ilike ${'%' + req.query.q + '%'}` : undefined))
      .orderBy(asc(products.name))
    return { store: { name: org.name, slug: org.slug, phone: org.phone, currency: org.baseCurrency }, items: rows.map(({ stock, ...r }) => ({ ...r, inStock: stock > 0 })) }
  })

  app.get('/products/:id', { schema: { ...T, summary: 'One published product with its sizes/colours availability.', params: z.object({ id: z.string() }), querystring: z.object({ org: z.string().default('hodan-fashion') }) } }, async (req) => {
    const org = await db.query.organizations.findFirst({ where: eq(organizations.slug, req.query.org) })
    if (!org) throw notFound('Store')
    const p = await db.query.products.findFirst({ where: and(eq(products.orgId, org.id), eq(products.code, req.params.id), eq(products.publishedOnline, true)) })
    if (!p) throw notFound('Product')
    const vs = await db.select({ sku: variants.sku, size: variants.size, color: variants.color, qty: sql<number>`coalesce(sum(${stockLevels.qty}),0)::int` })
      .from(variants).leftJoin(stockLevels, eq(stockLevels.variantId, variants.id)).where(eq(variants.productId, p.id)).groupBy(variants.id)
    return { id: p.code, name: p.name, price: p.price, emoji: p.emoji, image: p.imageUrl, description: p.description, unit: p.unit, variants: vs.map((v) => ({ sku: v.sku, size: v.size, color: v.color, available: v.qty > 0 })) }
  })

}
