/** Stock levels, movement ledger, adjustments/damage, transfers, stock counts, warehouse map, alerts. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm'
import { db, type DbOrTx } from '../db/index.js'
import { bins, branches, products, stockCounts, stockLevels, stockMovements, transferLines, transfers, users, variants, warehouseZones } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { badRequest, conflict, notFound } from '../lib/errors.js'
import { ACC, inventoryAccount, postJournal } from '../lib/ledger.js'
import { logActivity, notify } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { moveStock } from '../lib/stock.js'
import { paginate, round2 } from '../lib/util.js'
import { branchScope, can, limitOf } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const page = { page: z.coerce.number().optional(), pageSize: z.coerce.number().optional() }

async function getBranch(tx: DbOrTx, orgId: string, id: string) {
  const b = await tx.query.branches.findFirst({ where: and(eq(branches.id, id), eq(branches.orgId, orgId)) })
  if (!b) throw notFound('Branch')
  return b
}
async function variantCosts(tx: DbOrTx, orgId: string, ids: string[]) {
  const rows = await tx.select({ id: variants.id, cost: products.cost, name: products.name, size: variants.size, color: variants.color }).from(variants).innerJoin(products, eq(products.id, variants.productId)).where(and(eq(variants.orgId, orgId), inArray(variants.id, ids)))
  if (rows.length !== new Set(ids).size) throw badRequest('variant_missing', 'One or more variants do not exist')
  return new Map(rows.map((r) => [r.id, r]))
}

type AdjustInput = { branchId: string; reason: 'stock_in' | 'adjustment' | 'damaged'; note?: string; lines: { variantId: string; qty: number }[] }
/** Apply an adjustment and post its journal. Shared by the direct path and the approval handler. */
async function applyAdjustment(tx: DbOrTx, orgId: string, userId: string, a: AdjustInput) {
  const br = await getBranch(tx, orgId, a.branchId)
  const costs = await variantCosts(tx, orgId, a.lines.map((l) => l.variantId))
  const ref = await nextNumber(tx, orgId, 'adjust')
  let value = 0
  for (const l of a.lines) {
    const qty = a.reason === 'damaged' ? -Math.abs(l.qty) : a.reason === 'stock_in' ? Math.abs(l.qty) : l.qty
    await moveStock(tx, { orgId, variantId: l.variantId, branchId: br.id, type: a.reason === 'damaged' ? 'damaged' : 'adjustment', qty, ref, note: a.note, userId, unitCost: costs.get(l.variantId)!.cost })
    value += qty * costs.get(l.variantId)!.cost
  }
  value = round2(value)
  if (value !== 0) {
    const inv = inventoryAccount(br.isWarehouse)
    await postJournal(tx, { orgId, userId }, {
      memo: a.reason === 'damaged' ? `Damaged stock write-off — ${br.name}` : `Stock adjustment — ${br.name}`, ref, source: 'inventory', branchId: br.id,
      lines: value < 0 ? [{ account: ACC.shrinkage, debit: -value }, { account: inv, credit: -value }] : [{ account: inv, debit: value }, { account: ACC.shrinkage, credit: value }],
    })
  }
  return { ref, value }
}

export const inventoryRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Inventory'] }

  app.get('/stock', { preHandler: can(), schema: { ...T, summary: 'Variant-level stock (optionally one branch). Used by Stock page & POS availability.', querystring: z.object({ branchId: z.string().uuid().optional(), q: z.string().optional(), productId: z.string().uuid().optional(), zeroOnly: z.coerce.boolean().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const items = await db.select({ variantId: variants.id, sku: variants.sku, barcode: variants.barcode, size: variants.size, color: variants.color, productId: products.id, product: products.name, emoji: products.emoji, reorderLevel: products.reorderLevel, branchId: branches.id, branch: branches.name, branchCode: branches.code, qty: stockLevels.qty, bin: stockLevels.binCode })
      .from(stockLevels).innerJoin(variants, eq(variants.id, stockLevels.variantId)).innerJoin(products, eq(products.id, variants.productId)).innerJoin(branches, eq(branches.id, stockLevels.branchId))
      .where(and(eq(stockLevels.orgId, req.auth.orgId), req.query.branchId ? eq(stockLevels.branchId, req.query.branchId) : undefined, req.query.productId ? eq(products.id, req.query.productId) : undefined,
        req.query.q ? or(ilike(products.name, `%${req.query.q}%`), ilike(variants.sku, `%${req.query.q}%`)) : undefined, req.query.zeroOnly ? eq(stockLevels.qty, 0) : undefined))
      .orderBy(products.code, variants.sku, branches.code).limit(limit).offset(offset)
    return { ...pg, items }
  })

  app.get('/movements', { preHandler: can('stock', 'transfers', 'purchases', 'reports'), schema: { ...T, summary: 'Stock movement ledger.', querystring: z.object({ branchId: z.string().uuid().optional(), type: z.string().optional(), variantId: z.string().uuid().optional(), ...page }) } }, async (req) => {
    const { limit, offset, ...pg } = paginate(req.query)
    const items = await db.select({ m: stockMovements, product: products.name, size: variants.size, color: variants.color, sku: variants.sku, branch: branches.name, by: users.name })
      .from(stockMovements).innerJoin(variants, eq(variants.id, stockMovements.variantId)).innerJoin(products, eq(products.id, variants.productId)).innerJoin(branches, eq(branches.id, stockMovements.branchId)).leftJoin(users, eq(users.id, stockMovements.userId))
      .where(and(eq(stockMovements.orgId, req.auth.orgId), req.query.branchId ? eq(stockMovements.branchId, req.query.branchId) : undefined, req.query.type ? sql`${stockMovements.type} = ${req.query.type}` : undefined, req.query.variantId ? eq(stockMovements.variantId, req.query.variantId) : undefined))
      .orderBy(desc(stockMovements.createdAt)).limit(limit).offset(offset)
    return { ...pg, items: items.map(({ m, ...r }) => ({ ...m, ...r, variant: [r.color, r.size].filter(Boolean).join(' / ') })) }
  })

  const adjustBody = z.object({ branchId: z.string().uuid(), reason: z.enum(['stock_in', 'adjustment', 'damaged']), note: z.string().optional(), lines: z.array(z.object({ variantId: z.string().uuid(), qty: z.number().int().refine((n) => n !== 0) })).min(1) })
  app.post('/adjustments', { preHandler: can('stock'), schema: { ...T, summary: 'Stock in / adjustment / damage. Above the user\'s limit it becomes an approval.', body: adjustBody } }, async (req, reply) => {
    const b = req.body
    branchScope(req, b.branchId)
    const costs = await variantCosts(db, req.auth.orgId, b.lines.map((l) => l.variantId))
    const value = round2(b.lines.reduce((a, l) => a + Math.abs(l.qty) * costs.get(l.variantId)!.cost, 0))
    if (value > limitOf(req, 'adjust')) {
      const first = costs.get(b.lines[0]!.variantId)!
      const ap = await createApproval(db, { orgId: req.auth.orgId, kind: 'stock_adjust', title: `${b.reason === 'damaged' ? 'Damage write-off' : 'Stock adjustment'} · ${first.name}${b.lines.length > 1 ? ` +${b.lines.length - 1}` : ''}`, detail: b.note ?? `${b.lines.length} line(s), value $${value}`, amount: value, branchId: b.branchId, payload: b as unknown as Record<string, unknown>, requestedBy: req.auth.userId })
      reply.code(202)
      return { status: 'pending_approval', approvalId: ap.id, value }
    }
    const out = await db.transaction((tx) => applyAdjustment(tx, req.auth.orgId, req.auth.userId, b))
    await logActivity(db, { orgId: req.auth.orgId, userId: req.auth.userId, action: b.reason === 'damaged' ? 'Recorded damage' : 'Adjusted stock', module: 'Inventory', target: out.ref, severity: 'warning' })
    return { status: 'applied', ...out }
  })

  /* ───────── transfers ───────── */
  app.get('/transfers', { preHandler: can(), schema: { ...T, summary: 'Branch ↔ warehouse transfers.', querystring: z.object({ status: z.string().optional(), branchId: z.string().uuid().optional() }) } }, async (req) =>
    db.execute(sql`select t.*, fb.name as from_name, fb.code as from_code, tb.name as to_name, tb.code as to_code, u.name as requested_by_name,
      (select coalesce(sum(l.qty),0)::int from transfer_lines l where l.transfer_id = t.id) as items,
      (select coalesce(sum(l.qty * p.cost),0)::float from transfer_lines l join variants v on v.id = l.variant_id join products p on p.id = v.product_id where l.transfer_id = t.id) as value
      from transfers t join branches fb on fb.id = t.from_branch_id join branches tb on tb.id = t.to_branch_id left join users u on u.id = t.requested_by
      where t.org_id = ${req.auth.orgId} ${req.query.status ? sql`and t.status = ${req.query.status}` : sql``} ${req.query.branchId ? sql`and (t.from_branch_id = ${req.query.branchId} or t.to_branch_id = ${req.query.branchId})` : sql``}
      order by t.created_at desc`))

  app.get('/transfers/:id', { preHandler: can(), schema: { ...T, summary: 'Transfer with pick list.', params: uuidP } }, async (req) => {
    const t = await db.query.transfers.findFirst({ where: and(eq(transfers.id, req.params.id), eq(transfers.orgId, req.auth.orgId)) })
    if (!t) throw notFound('Transfer')
    const lines = await db.select({ id: transferLines.id, variantId: transferLines.variantId, qty: transferLines.qty, receivedQty: transferLines.receivedQty, sku: variants.sku, size: variants.size, color: variants.color, product: products.name, bin: stockLevels.binCode })
      .from(transferLines).innerJoin(variants, eq(variants.id, transferLines.variantId)).innerJoin(products, eq(products.id, variants.productId))
      .leftJoin(stockLevels, and(eq(stockLevels.variantId, transferLines.variantId), eq(stockLevels.branchId, t.fromBranchId))).where(eq(transferLines.transferId, t.id))
    return { ...t, lines }
  })

  app.post('/transfers', { preHandler: can('transfers', 'stock', 'pos'), schema: { ...T, summary: 'Request a transfer. Inventory/managers create it approved; branch staff requests go to approval.', body: z.object({ fromBranchId: z.string().uuid(), toBranchId: z.string().uuid(), note: z.string().optional(), lines: z.array(z.object({ variantId: z.string().uuid(), qty: z.number().int().positive() })).min(1) }) } }, async (req, reply) => {
    const b = req.body
    if (b.fromBranchId === b.toBranchId) throw badRequest('same_branch', 'From and to branch must differ')
    const autoApprove = ['owner', 'manager', 'inventory'].includes(req.auth.role)
    const out = await db.transaction(async (tx) => {
      const [from, to] = [await getBranch(tx, req.auth.orgId, b.fromBranchId), await getBranch(tx, req.auth.orgId, b.toBranchId)]
      const costs = await variantCosts(tx, req.auth.orgId, b.lines.map((l) => l.variantId))
      const number = await nextNumber(tx, req.auth.orgId, 'transfer')
      const [t] = await tx.insert(transfers).values({ orgId: req.auth.orgId, number, fromBranchId: from.id, toBranchId: to.id, note: b.note, status: autoApprove ? 'approved' : 'requested', requestedBy: req.auth.userId, approvedBy: autoApprove ? req.auth.userId : null }).returning()
      await tx.insert(transferLines).values(b.lines.map((l) => ({ transferId: t!.id, variantId: l.variantId, qty: l.qty })))
      if (!autoApprove) {
        const qty = b.lines.reduce((a, l) => a + l.qty, 0)
        await createApproval(tx, { orgId: req.auth.orgId, kind: 'transfer', title: `Transfer ${qty} items → ${to.name}`, detail: `${number} · ${from.name} → ${to.name}`, amount: round2(b.lines.reduce((a, l) => a + l.qty * costs.get(l.variantId)!.cost, 0)), entityType: 'transfer', entityId: t!.id, branchId: to.id, requestedBy: req.auth.userId })
      } else {
        await notify(tx, { orgId: req.auth.orgId, kind: 'stock', title: `Transfer ${number} approved`, body: `${from.name} → ${to.name}: pick & dispatch`, roles: ['inventory'], branchId: from.id, excludeUserId: req.auth.userId })
      }
      return t!
    })
    reply.code(201); return out
  })

  app.post('/transfers/:id/dispatch', { preHandler: can('transfers', 'stock'), schema: { ...T, summary: 'Pick & dispatch: deducts stock at source, status → in_transit.', params: uuidP } }, async (req) =>
    db.transaction(async (tx) => {
      const t = await tx.query.transfers.findFirst({ where: and(eq(transfers.id, req.params.id), eq(transfers.orgId, req.auth.orgId)) })
      if (!t) throw notFound('Transfer')
      if (t.status !== 'approved') throw conflict('bad_status', `Transfer is ${t.status}, it must be approved first`)
      const lines = await tx.select().from(transferLines).where(eq(transferLines.transferId, t.id))
      for (const l of lines) await moveStock(tx, { orgId: req.auth.orgId, variantId: l.variantId, branchId: t.fromBranchId, type: 'transfer_out', qty: -l.qty, ref: t.number, userId: req.auth.userId })
      const [row] = await tx.update(transfers).set({ status: 'in_transit', dispatchedAt: new Date() }).where(eq(transfers.id, t.id)).returning()
      await notify(tx, { orgId: req.auth.orgId, kind: 'stock', title: `Transfer ${t.number} on the way`, body: `${lines.reduce((a, l) => a + l.qty, 0)} items dispatched`, perm: 'stock', roles: ['manager'], branchId: t.toBranchId })
      return row
    }))

  app.post('/transfers/:id/receive', { preHandler: can('transfers', 'stock', 'pos'), schema: { ...T, summary: 'Receive at destination (optionally partial). Posts inter-location inventory journal.', params: uuidP, body: z.object({ lines: z.array(z.object({ lineId: z.string().uuid(), receivedQty: z.number().int().min(0) })).optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const t = await tx.query.transfers.findFirst({ where: and(eq(transfers.id, req.params.id), eq(transfers.orgId, req.auth.orgId)) })
      if (!t) throw notFound('Transfer')
      if (t.status !== 'in_transit') throw conflict('bad_status', `Transfer is ${t.status}`)
      branchScope(req, t.toBranchId)
      const [from, to] = [await getBranch(tx, req.auth.orgId, t.fromBranchId), await getBranch(tx, req.auth.orgId, t.toBranchId)]
      const lines = await tx.select().from(transferLines).where(eq(transferLines.transferId, t.id))
      const costs = await variantCosts(tx, req.auth.orgId, lines.map((l) => l.variantId))
      let sentValue = 0; let recValue = 0
      for (const l of lines) {
        const rec = req.body.lines?.find((x) => x.lineId === l.id)?.receivedQty ?? l.qty
        await tx.update(transferLines).set({ receivedQty: rec }).where(eq(transferLines.id, l.id))
        await moveStock(tx, { orgId: req.auth.orgId, variantId: l.variantId, branchId: t.toBranchId, type: 'transfer_in', qty: rec, ref: t.number, userId: req.auth.userId, note: rec < l.qty ? `Short by ${l.qty - rec}` : undefined })
        sentValue += l.qty * costs.get(l.variantId)!.cost; recValue += rec * costs.get(l.variantId)!.cost
      }
      sentValue = round2(sentValue); recValue = round2(recValue)
      const fromAcc = inventoryAccount(from.isWarehouse); const toAcc = inventoryAccount(to.isWarehouse)
      const jl = [] as { account: string; debit?: number; credit?: number; branchId?: string }[]
      if (fromAcc !== toAcc || sentValue !== recValue) {
        jl.push({ account: fromAcc, credit: sentValue, branchId: from.id })
        if (recValue) jl.push({ account: toAcc, debit: recValue, branchId: to.id })
        if (sentValue !== recValue) jl.push({ account: ACC.shrinkage, debit: round2(sentValue - recValue), branchId: to.id })
        await postJournal(tx, { orgId: req.auth.orgId, userId: req.auth.userId }, { memo: `Transfer ${t.number} ${from.name} → ${to.name}`, ref: t.number, source: 'inventory', lines: jl })
      }
      const [row] = await tx.update(transfers).set({ status: 'received', receivedAt: new Date() }).where(eq(transfers.id, t.id)).returning()
      await notify(tx, { orgId: req.auth.orgId, kind: 'stock', title: 'Transfer arrived', body: `${t.number} received at ${to.name}`, roles: ['manager', 'inventory'], userIds: t.requestedBy ? [t.requestedBy] : [], excludeUserId: req.auth.userId })
      return row
    }))

  app.post('/transfers/:id/reject', { preHandler: can('transfers'), schema: { ...T, summary: 'Reject a requested transfer.', params: uuidP } }, async (req) => {
    const [row] = await db.update(transfers).set({ status: 'rejected' }).where(and(eq(transfers.id, req.params.id), eq(transfers.orgId, req.auth.orgId), inArray(transfers.status, ['requested', 'approved']))).returning()
    if (!row) throw conflict('bad_status', 'Only requested/approved transfers can be rejected')
    return row
  })

  /* ───────── stock counts ───────── */
  app.get('/counts', { preHandler: can('stock'), schema: { ...T, summary: 'Cycle-count sessions.' } }, async (req) => db.select().from(stockCounts).where(eq(stockCounts.orgId, req.auth.orgId)).orderBy(desc(stockCounts.createdAt)))
  app.post('/counts', { preHandler: can('stock'), schema: { ...T, summary: 'Start a count: snapshots expected qty for the chosen variants (or the whole branch).', body: z.object({ branchId: z.string().uuid(), name: z.string(), zone: z.string().optional(), variantIds: z.array(z.string().uuid()).optional() }) } }, async (req, reply) => {
    const lv = await db.select({ variantId: stockLevels.variantId, qty: stockLevels.qty }).from(stockLevels).where(and(eq(stockLevels.orgId, req.auth.orgId), eq(stockLevels.branchId, req.body.branchId), req.body.variantIds ? inArray(stockLevels.variantId, req.body.variantIds) : undefined))
    const number = await nextNumber(db, req.auth.orgId, 'count')
    const [row] = await db.insert(stockCounts).values({ orgId: req.auth.orgId, number, name: req.body.name, branchId: req.body.branchId, zone: req.body.zone, createdBy: req.auth.userId, lines: lv.map((l) => ({ variantId: l.variantId, expected: l.qty, counted: null })) }).returning()
    reply.code(201); return row
  })
  app.patch('/counts/:id', { preHandler: can('stock'), schema: { ...T, summary: 'Record scanned/counted quantities.', params: uuidP, body: z.object({ lines: z.array(z.object({ variantId: z.string().uuid(), counted: z.number().int().min(0) })) }) } }, async (req) => {
    const c = await db.query.stockCounts.findFirst({ where: and(eq(stockCounts.id, req.params.id), eq(stockCounts.orgId, req.auth.orgId)) })
    if (!c || c.status === 'done') throw notFound('Open count')
    const lines = [...c.lines]
    for (const u of req.body.lines) {
      const l = lines.find((x) => x.variantId === u.variantId)
      if (l) l.counted = u.counted; else lines.push({ variantId: u.variantId, expected: 0, counted: u.counted })
    }
    const [row] = await db.update(stockCounts).set({ lines }).where(eq(stockCounts.id, c.id)).returning()
    return row
  })
  app.post('/counts/:id/close', { preHandler: can('stock'), schema: { ...T, summary: 'Close the count: posts variances as stock movements + journal.', params: uuidP } }, async (req) =>
    db.transaction(async (tx) => {
      const c = await tx.query.stockCounts.findFirst({ where: and(eq(stockCounts.id, req.params.id), eq(stockCounts.orgId, req.auth.orgId)) })
      if (!c || c.status === 'done') throw notFound('Open count')
      const counted = c.lines.filter((l) => l.counted !== null && l.counted !== l.expected)
      let value = 0
      if (counted.length) {
        const br = await getBranch(tx, req.auth.orgId, c.branchId)
        const costs = await variantCosts(tx, req.auth.orgId, counted.map((l) => l.variantId))
        for (const l of counted) {
          const diff = l.counted! - l.expected
          await moveStock(tx, { orgId: req.auth.orgId, variantId: l.variantId, branchId: c.branchId, type: 'count', qty: diff, ref: c.number, note: 'Cycle count variance', userId: req.auth.userId, allowNegative: true })
          value += diff * costs.get(l.variantId)!.cost
        }
        value = round2(value)
        if (value) {
          const inv = inventoryAccount(br.isWarehouse)
          await postJournal(tx, { orgId: req.auth.orgId, userId: req.auth.userId }, { memo: `Stock count variance ${c.number}`, ref: c.number, source: 'inventory', branchId: br.id, lines: value < 0 ? [{ account: ACC.shrinkage, debit: -value }, { account: inv, credit: -value }] : [{ account: inv, debit: value }, { account: ACC.shrinkage, credit: value }] })
        }
      }
      const [row] = await tx.update(stockCounts).set({ status: 'done', closedAt: new Date() }).where(eq(stockCounts.id, c.id)).returning()
      return { ...row, variances: counted.length, varianceValue: value }
    }))

  /* ───────── warehouse map, alerts, valuation ───────── */
  app.get('/warehouse', { preHandler: can('stock', 'transfers'), schema: { ...T, summary: 'Warehouse zones & bins (isometric map).', querystring: z.object({ branchId: z.string().uuid().optional() }) } }, async (req) => {
    const zones = await db.select().from(warehouseZones).where(and(eq(warehouseZones.orgId, req.auth.orgId), req.query.branchId ? eq(warehouseZones.branchId, req.query.branchId) : undefined))
    const bs = zones.length ? await db.select({ b: bins, product: products.name, sku: products.sku }).from(bins).leftJoin(products, eq(products.id, bins.productId)).where(inArray(bins.zoneId, zones.map((z) => z.id))).orderBy(bins.code) : []
    return zones.map((z) => ({ ...z, bins: bs.filter((x) => x.b.zoneId === z.id).map((x) => ({ ...x.b, product: x.product, sku: x.sku })) }))
  })

  app.get('/alerts', { preHandler: can(), schema: { ...T, summary: 'Reorder alerts, broken size runs, dead stock (no sale in 30+ days).' } }, async (req) => {
    const reorder = await db.execute(sql`
      select p.id, p.code, p.name, p.emoji, p.reorder_level, coalesce(sum(sl.qty) filter (where not b.is_warehouse),0)::int as shop_qty, coalesce(sum(sl.qty) filter (where b.is_warehouse),0)::int as warehouse_qty
      from products p join variants v on v.product_id = p.id left join stock_levels sl on sl.variant_id = v.id left join branches b on b.id = sl.branch_id
      where p.org_id = ${req.auth.orgId} and p.status = 'active' group by p.id having coalesce(sum(sl.qty) filter (where not b.is_warehouse),0) < p.reorder_level * 5 order by 6`)
    const brokenSizes = await db.execute(sql`
      select p.id, p.name, b.name as branch, b.id as branch_id, array_agg(distinct v.size) as missing_sizes
      from stock_levels sl join variants v on v.id = sl.variant_id join products p on p.id = v.product_id join branches b on b.id = sl.branch_id
      where sl.org_id = ${req.auth.orgId} and not b.is_warehouse and sl.qty = 0 and p.status = 'active' group by p.id, b.id order by p.name`)
    const dead = await db.execute(sql`
      select p.id, p.name, p.emoji, (select max(s.created_at) from sale_lines l join sales s on s.id = l.sale_id where l.product_id = p.id) as last_sold,
        (select coalesce(sum(sl.qty),0)::int from variants v join stock_levels sl on sl.variant_id = v.id where v.product_id = p.id) as qty,
        (select coalesce(sum(sl.qty),0)::float from variants v join stock_levels sl on sl.variant_id = v.id where v.product_id = p.id) * p.cost as value
      from products p where p.org_id = ${req.auth.orgId} and p.status = 'active'
        and not exists (select 1 from sale_lines l join sales s on s.id = l.sale_id where l.product_id = p.id and s.created_at > now() - interval '30 days')
      order by value desc`)
    return { reorder, brokenSizes, deadStock: dead }
  })

  app.get('/valuation', { preHandler: can('cost', 'reports'), schema: { ...T, summary: 'Inventory value at cost & retail, by branch and category.' } }, async (req) => ({
    byBranch: await db.execute(sql`select b.id, b.name, b.code, coalesce(sum(sl.qty),0)::int as units, coalesce(sum(sl.qty*p.cost),0)::float as cost_value, coalesce(sum(sl.qty*p.price),0)::float as retail_value
      from branches b left join stock_levels sl on sl.branch_id = b.id left join variants v on v.id = sl.variant_id left join products p on p.id = v.product_id where b.org_id = ${req.auth.orgId} group by b.id order by b.name`),
    byCategory: await db.execute(sql`select c.id, c.name, c.name_so, coalesce(sum(sl.qty),0)::int as units, coalesce(sum(sl.qty*p.cost),0)::float as cost_value
      from categories c left join products p on p.category_id = c.id left join variants v on v.product_id = p.id left join stock_levels sl on sl.variant_id = v.id where c.org_id = ${req.auth.orgId} group by c.id order by cost_value desc`),
  }))
}

registerApprovalHandler('stock_adjust', {
  async onApprove(tx, a, d) { await applyAdjustment(tx, d.orgId, a.requestedBy ?? d.userId, a.payload as unknown as AdjustInput) },
})
registerApprovalHandler('transfer', {
  async onApprove(tx, a, d) { await tx.update(transfers).set({ status: 'approved', approvedBy: d.userId }).where(and(eq(transfers.id, a.entityId!), eq(transfers.orgId, d.orgId))) },
  async onReject(tx, a, d) { await tx.update(transfers).set({ status: 'rejected' }).where(and(eq(transfers.id, a.entityId!), eq(transfers.orgId, d.orgId))) },
})
