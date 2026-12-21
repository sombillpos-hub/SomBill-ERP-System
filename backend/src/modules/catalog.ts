/** Categories, brands, products & variants, barcode lookup. */
import { assertWithinLimit } from '../lib/billing.js'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import type { FastifyRequest } from 'fastify'
import { z } from 'zod'
import { and, asc, eq, ilike, inArray, or, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { branches, brands, categories, products, stockLevels, variants } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { notFound } from '../lib/errors.js'
import { logActivity } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { paginate } from '../lib/util.js'
import { can } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const seesCost = (req: FastifyRequest) => req.auth.role === 'owner' || req.auth.perms.includes('cost')
const hideCost = <T extends { cost?: unknown }>(req: FastifyRequest, row: T) => (seesCost(req) ? row : { ...row, cost: undefined })

/** Per-product stock by branch code, e.g. { hq: 40, wh: 210 } */
async function stockByProduct(orgId: string, productIds: string[]) {
  if (!productIds.length) return new Map<string, Record<string, number>>()
  const rows = await db.select({ productId: variants.productId, branch: branches.code, qty: sql<number>`sum(${stockLevels.qty})::int` })
    .from(stockLevels).innerJoin(variants, eq(variants.id, stockLevels.variantId)).innerJoin(branches, eq(branches.id, stockLevels.branchId))
    .where(and(eq(stockLevels.orgId, orgId), inArray(variants.productId, productIds))).groupBy(variants.productId, branches.code)
  const m = new Map<string, Record<string, number>>()
  for (const r of rows) { const o = m.get(r.productId) ?? {}; o[r.branch] = r.qty; m.set(r.productId, o) }
  return m
}

const productBody = z.object({
  name: z.string().min(2), brandId: z.string().uuid().nullable().optional(), categoryId: z.string().uuid().nullable().optional(),
  sku: z.string().min(2).optional(), barcode: z.string().optional(), unit: z.enum(['pcs', 'pair', 'box', 'kg', 'carton']).default('pcs'),
  cost: z.number().min(0), price: z.number().min(0), wholesale: z.number().min(0).optional(), cartonQty: z.number().int().min(1).default(1), reorderLevel: z.number().int().min(0).default(0),
  status: z.enum(['active', 'draft', 'archived']).default('active'), emoji: z.string().optional(), imageUrl: z.string().url().optional(), description: z.string().optional(), publishedOnline: z.boolean().default(false),
  /** generate the size × colour matrix */
  sizes: z.array(z.string()).default([]), colors: z.array(z.string()).default([]),
})

export const catalogRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Catalog'] }

  /* categories & brands */
  app.get('/categories', { preHandler: can(), schema: { ...T, summary: 'Categories with product counts and stock value.' } }, async (req) =>
    db.execute(sql`select c.*, (select count(*)::int from products p where p.category_id = c.id) as products,
      (select coalesce(sum(sl.qty * p.cost),0)::float from products p join variants v on v.product_id = p.id join stock_levels sl on sl.variant_id = v.id where p.category_id = c.id) as stock_value
      from categories c where c.org_id = ${req.auth.orgId} order by c.code`))
  const catBody = z.object({ code: z.string().optional(), name: z.string().min(2), nameSo: z.string().optional(), icon: z.string().optional(), color: z.string().optional(), parentId: z.string().uuid().nullable().optional() })
  app.post('/categories', { preHandler: can('products'), schema: { ...T, summary: 'Create category.', body: catBody } }, async (req, reply) => {
    const [row] = await db.insert(categories).values({ ...req.body, code: req.body.code ?? `cat-${Date.now().toString(36)}`, orgId: req.auth.orgId }).returning()
    reply.code(201); return row
  })
  app.patch('/categories/:id', { preHandler: can('products'), schema: { ...T, summary: 'Update category.', params: uuidP, body: catBody.partial() } }, async (req) => {
    const [row] = await db.update(categories).set(req.body).where(and(eq(categories.id, req.params.id), eq(categories.orgId, req.auth.orgId))).returning()
    if (!row) throw notFound('Category'); return row
  })
  app.get('/brands', { preHandler: can(), schema: { ...T, summary: 'Brands.' } }, async (req) =>
    db.execute(sql`select b.*, (select count(*)::int from products p where p.brand_id = b.id) as products from brands b where b.org_id = ${req.auth.orgId} order by b.name`))
  const brandBody = z.object({ code: z.string().optional(), name: z.string().min(1), origin: z.string().optional(), tier: z.enum(['premium', 'mid', 'value']).default('mid') })
  app.post('/brands', { preHandler: can('products'), schema: { ...T, summary: 'Create brand.', body: brandBody } }, async (req, reply) => {
    const [row] = await db.insert(brands).values({ ...req.body, code: req.body.code ?? `br-${Date.now().toString(36)}`, orgId: req.auth.orgId }).returning()
    reply.code(201); return row
  })

  /* products */
  app.get('/products', { preHandler: can(), schema: { ...T, summary: 'Products with stock per branch. Filters: search, category, brand, status, low stock.', querystring: z.object({
    q: z.string().optional(), categoryId: z.string().uuid().optional(), brandId: z.string().uuid().optional(), status: z.string().optional(), lowStock: z.coerce.boolean().optional(),
    page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(),
  }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const where = and(eq(products.orgId, req.auth.orgId),
      req.query.q ? or(ilike(products.name, `%${req.query.q}%`), ilike(products.sku, `%${req.query.q}%`), eq(products.barcode, req.query.q)) : undefined,
      req.query.categoryId ? eq(products.categoryId, req.query.categoryId) : undefined, req.query.brandId ? eq(products.brandId, req.query.brandId) : undefined,
      req.query.status ? eq(products.status, req.query.status) : undefined)
    const rows = await db.select({ p: products, brand: brands.name, category: categories.name, categorySo: categories.nameSo,
      sold30: sql<number>`(select coalesce(sum(sl.qty),0)::int from sale_lines sl join sales s on s.id = sl.sale_id where sl.product_id = ${products.id} and s.created_at > now() - interval '30 days')`,
      lastSoldAt: sql<string | null>`(select max(s.created_at) from sale_lines sl join sales s on s.id = sl.sale_id where sl.product_id = ${products.id})` })
      .from(products).leftJoin(brands, eq(brands.id, products.brandId)).leftJoin(categories, eq(categories.id, products.categoryId))
      .where(where).orderBy(asc(products.code)).limit(limit).offset(offset)
    const stock = await stockByProduct(req.auth.orgId, rows.map((r) => r.p.id))
    let items = rows.map((r) => {
      const s = stock.get(r.p.id) ?? {}
      const total = Object.values(s).reduce((a, b) => a + b, 0)
      return hideCost(req, { ...r.p, brand: r.brand, category: r.category, categorySo: r.categorySo, sold30: r.sold30, lastSoldAt: r.lastSoldAt, stock: s, totalStock: total, lowStock: total - (s.wh ?? 0) < r.p.reorderLevel * 5 })
    })
    if (req.query.lowStock) items = items.filter((i) => i.lowStock)
    return { ...pg, items }
  })

  app.get('/products/:id', { preHandler: can(), schema: { ...T, summary: 'Product detail with every variant and its stock per branch.', params: uuidP } }, async (req) => {
    const p = await db.query.products.findFirst({ where: and(eq(products.id, req.params.id), eq(products.orgId, req.auth.orgId)) })
    if (!p) throw notFound('Product')
    const vs = await db.select().from(variants).where(eq(variants.productId, p.id)).orderBy(variants.color, variants.size)
    const levels = vs.length ? await db.select({ variantId: stockLevels.variantId, branch: branches.code, qty: stockLevels.qty, bin: stockLevels.binCode }).from(stockLevels).innerJoin(branches, eq(branches.id, stockLevels.branchId)).where(inArray(stockLevels.variantId, vs.map((v) => v.id))) : []
    return hideCost(req, { ...p, variants: vs.map((v) => ({ ...v, stock: Object.fromEntries(levels.filter((l) => l.variantId === v.id).map((l) => [l.branch, l.qty])) })) })
  })

  app.post('/products', { preHandler: can('products'), schema: { ...T, summary: 'Create product + variant matrix (sizes × colours → SKUs).', body: productBody } }, async (req, reply) => {
    const { sizes, colors, ...b } = req.body
    await assertWithinLimit(db, req.auth.orgId, 'products')
    const out = await db.transaction(async (tx) => {
      const code = await nextNumber(tx, req.auth.orgId, 'product')
      const sku = b.sku ?? `SB-${code.replace('P-', '')}`
      const [p] = await tx.insert(products).values({ ...b, orgId: req.auth.orgId, code, sku, wholesale: b.wholesale ?? Math.round(b.price * 0.84 * 100) / 100 }).returning()
      const cs = colors.length ? colors : [null]; const ss = sizes.length ? sizes : [null]
      const vs = cs.flatMap((c) => ss.map((s) => ({ orgId: req.auth.orgId, productId: p!.id, color: c, size: s, sku: [sku, c?.slice(0, 2).toUpperCase(), s].filter(Boolean).join('-') })))
      await tx.insert(variants).values(vs)
      await logActivity(tx, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Created product', module: 'Products', target: p!.name })
      return p!
    })
    reply.code(201); return out
  })

  app.patch('/products/:id', { preHandler: can('products'), schema: { ...T, summary: 'Update product. Price changes by non-managers become a price-change approval.', params: uuidP, body: productBody.omit({ sizes: true, colors: true }).partial() } }, async (req) => {
    const cur = await db.query.products.findFirst({ where: and(eq(products.id, req.params.id), eq(products.orgId, req.auth.orgId)) })
    if (!cur) throw notFound('Product')
    const { price, ...rest } = req.body
    const needsApproval = price !== undefined && price !== cur.price && !['owner', 'manager'].includes(req.auth.role)
    const [row] = await db.update(products).set({ ...rest, ...(needsApproval || price === undefined ? {} : { price }) }).where(eq(products.id, cur.id)).returning()
    if (price !== undefined && price !== cur.price) {
      if (needsApproval) {
        const a = await createApproval(db, { orgId: req.auth.orgId, kind: 'price', title: `Price change · ${cur.name}`, detail: `$${cur.price} → $${price} across all branches`, amount: price, entityType: 'product', entityId: cur.id, payload: { from: cur.price, to: price }, requestedBy: req.auth.userId })
        return { ...row, pendingApproval: a.id }
      }
      await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Changed price', module: 'Products', target: `${cur.name}: $${cur.price} → $${price}`, severity: 'warning' })
    }
    return row
  })

  app.post('/products/:id/variants', { preHandler: can('products'), schema: { ...T, summary: 'Add a variant (size/colour) to a product.', params: uuidP, body: z.object({ size: z.string().optional(), color: z.string().optional(), sku: z.string().optional(), barcode: z.string().optional(), priceOverride: z.number().optional() }) } }, async (req, reply) => {
    const p = await db.query.products.findFirst({ where: and(eq(products.id, req.params.id), eq(products.orgId, req.auth.orgId)) })
    if (!p) throw notFound('Product')
    const [row] = await db.insert(variants).values({ ...req.body, orgId: req.auth.orgId, productId: p.id, sku: req.body.sku ?? [p.sku, req.body.color?.slice(0, 2).toUpperCase(), req.body.size].filter(Boolean).join('-') }).returning()
    reply.code(201); return row
  })

  app.get('/lookup', { preHandler: can(), schema: { ...T, summary: 'Barcode / SKU scan → variant, product, price and stock at a branch (POS scanner).', querystring: z.object({ code: z.string().min(1), branchId: z.string().uuid().optional() }) } }, async (req) => {
    const [hit] = await db.select({ v: variants, p: products }).from(variants).innerJoin(products, eq(products.id, variants.productId))
      .where(and(eq(variants.orgId, req.auth.orgId), or(eq(variants.barcode, req.query.code), eq(variants.sku, req.query.code), eq(products.barcode, req.query.code)))).limit(1)
    if (!hit) throw notFound('Barcode')
    const branchId = req.query.branchId ?? req.auth.branchId
    const lvl = branchId ? await db.query.stockLevels.findFirst({ where: and(eq(stockLevels.variantId, hit.v.id), eq(stockLevels.branchId, branchId)) }) : undefined
    return { variant: hit.v, product: hideCost(req, hit.p), price: hit.v.priceOverride ?? hit.p.price, stockHere: lvl?.qty ?? 0 }
  })
}

registerApprovalHandler('price', {
  async onApprove(tx, a, d) {
    await tx.update(products).set({ price: Number(a.payload.to) }).where(and(eq(products.id, a.entityId!), eq(products.orgId, d.orgId)))
    await logActivity(tx, { orgId: d.orgId, userId: d.userId, action: 'Approved price change', module: 'Products', target: a.title, severity: 'warning' })
  },
})
