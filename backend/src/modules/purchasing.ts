/** Suppliers, purchase orders, receiving (GRN) with landed cost, supplier payments. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { db, type DbOrTx } from '../db/index.js'
import { branches, invoices, payments, poLines, products, purchaseOrders, suppliers, variants } from '../db/schema.js'
import { createApproval, registerApprovalHandler } from '../lib/approvals.js'
import { badRequest, conflict, notFound } from '../lib/errors.js'
import { ACC, inventoryAccount, METHOD_ACCOUNT, postJournal, type PayMethod } from '../lib/ledger.js'
import { logActivity, notify } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { moveStock } from '../lib/stock.js'
import { addDays, round2, today } from '../lib/util.js'
import { can, limitOf } from '../plugins/auth.js'

const uuidP = z.object({ id: z.string().uuid() })
const payMethod = z.enum(['cash', 'evc', 'zaad', 'edahab', 'sahal', 'bank', 'card'])
const termsDays = (terms?: string | null) => Number(/Net\s*(\d+)/i.exec(terms ?? '')?.[1] ?? 30)

export const purchasingRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['Purchasing'] }

  app.get('/suppliers', { preHandler: can('purchases', 'accounting', 'cost'), schema: { ...T, summary: 'Suppliers with payable balance and scorecard (on-time %, fill rate).' } }, async (req) =>
    db.execute(sql`select s.*,
      (select coalesce(sum(po.subtotal),0)::float from purchase_orders po where po.supplier_id = s.id and po.status <> 'cancelled') as total_purchased,
      (select max(po.created_at) from purchase_orders po where po.supplier_id = s.id) as last_order,
      (select round(100.0 * sum(l.received_qty) / nullif(sum(l.qty),0))::int from po_lines l join purchase_orders po on po.id = l.po_id where po.supplier_id = s.id and po.status in ('received','partial')) as fill_rate
      from suppliers s where s.org_id = ${req.auth.orgId} order by s.code`))
  const supBody = z.object({ name: z.string().min(2), country: z.string().optional(), flag: z.string().optional(), contact: z.string().optional(), phone: z.string().optional(), email: z.string().email().optional(), terms: z.string().optional(), leadDays: z.number().int().optional(), categories: z.array(z.string()).optional() })
  app.post('/suppliers', { preHandler: can('purchases'), schema: { ...T, summary: 'Add supplier.', body: supBody } }, async (req, reply) => {
    const code = await nextNumber(db, req.auth.orgId, 'supplier')
    const [row] = await db.insert(suppliers).values({ ...req.body, orgId: req.auth.orgId, code }).returning()
    reply.code(201); return row
  })
  app.patch('/suppliers/:id', { preHandler: can('purchases'), schema: { ...T, summary: 'Update supplier.', params: uuidP, body: supBody.partial().extend({ rating: z.number().min(0).max(5).optional() }) } }, async (req) => {
    const [row] = await db.update(suppliers).set(req.body).where(and(eq(suppliers.id, req.params.id), eq(suppliers.orgId, req.auth.orgId))).returning()
    if (!row) throw notFound('Supplier'); return row
  })

  app.get('/purchase-orders', { preHandler: can('purchases', 'accounting'), schema: { ...T, summary: 'Purchase orders.', querystring: z.object({ status: z.string().optional(), supplierId: z.string().uuid().optional() }) } }, async (req) =>
    db.select({ po: purchaseOrders, supplier: suppliers.name, branch: branches.name, items: sql<number>`(select coalesce(sum(qty),0)::int from po_lines where po_id = ${purchaseOrders.id})` })
      .from(purchaseOrders).innerJoin(suppliers, eq(suppliers.id, purchaseOrders.supplierId)).innerJoin(branches, eq(branches.id, purchaseOrders.branchId))
      .where(and(eq(purchaseOrders.orgId, req.auth.orgId), req.query.status ? eq(purchaseOrders.status, req.query.status) : undefined, req.query.supplierId ? eq(purchaseOrders.supplierId, req.query.supplierId) : undefined))
      .orderBy(desc(purchaseOrders.createdAt)).then((r) => r.map((x) => ({ ...x.po, supplier: x.supplier, branch: x.branch, items: x.items }))))

  app.get('/purchase-orders/:id', { preHandler: can('purchases', 'accounting'), schema: { ...T, summary: 'PO detail with lines.', params: uuidP } }, async (req) => {
    const po = await db.query.purchaseOrders.findFirst({ where: and(eq(purchaseOrders.id, req.params.id), eq(purchaseOrders.orgId, req.auth.orgId)) })
    if (!po) throw notFound('Purchase order')
    const lines = await db.select({ l: poLines, product: products.name, sku: variants.sku, size: variants.size, color: variants.color }).from(poLines).innerJoin(variants, eq(variants.id, poLines.variantId)).innerJoin(products, eq(products.id, variants.productId)).where(eq(poLines.poId, po.id)).orderBy(asc(products.name))
    const sup = await db.query.suppliers.findFirst({ where: eq(suppliers.id, po.supplierId) })
    return { ...po, supplier: sup, lines: lines.map((x) => ({ ...x.l, product: x.product, sku: x.sku, variant: [x.color, x.size].filter(Boolean).join(' / ') })) }
  })

  app.post('/purchase-orders', { preHandler: can('purchases'), schema: { ...T, summary: 'Create PO (draft). Above the user\'s PO limit it goes to approval when submitted.', body: z.object({
    supplierId: z.string().uuid(), branchId: z.string().uuid(), expectedOn: z.string().optional(), note: z.string().optional(), submit: z.boolean().default(true),
    shipping: z.number().min(0).default(0), transport: z.number().min(0).default(0), customs: z.number().min(0).default(0),
    lines: z.array(z.object({ variantId: z.string().uuid(), qty: z.number().int().positive(), unitCost: z.number().min(0) })).min(1),
  }) } }, async (req, reply) => {
    const b = req.body
    const out = await db.transaction(async (tx) => {
      const sup = await tx.query.suppliers.findFirst({ where: and(eq(suppliers.id, b.supplierId), eq(suppliers.orgId, req.auth.orgId)) })
      if (!sup) throw notFound('Supplier')
      const subtotal = round2(b.lines.reduce((a, l) => a + l.qty * l.unitCost, 0))
      const needsApproval = b.submit && subtotal > limitOf(req, 'po')
      const number = await nextNumber(tx, req.auth.orgId, 'po')
      const [po] = await tx.insert(purchaseOrders).values({ orgId: req.auth.orgId, number, supplierId: sup.id, branchId: b.branchId, expectedOn: b.expectedOn ?? addDays(today(), sup.leadDays ?? 7), note: b.note, subtotal, shipping: b.shipping, transport: b.transport, customs: b.customs, createdBy: req.auth.userId, status: !b.submit ? 'draft' : needsApproval ? 'pending_approval' : 'ordered' }).returning()
      await tx.insert(poLines).values(b.lines.map((l) => ({ poId: po!.id, ...l })))
      if (needsApproval) await createApproval(tx, { orgId: req.auth.orgId, kind: 'purchase', title: `Purchase order ${number} · ${sup.name}`, detail: `${b.lines.length} lines, subtotal $${subtotal}`, amount: subtotal, entityType: 'purchase_order', entityId: po!.id, requestedBy: req.auth.userId })
      return po!
    })
    reply.code(201); return out
  })

  app.post('/purchase-orders/:id/status', { preHandler: can('purchases'), schema: { ...T, summary: 'Move PO: ordered → in_transit, or cancel.', params: uuidP, body: z.object({ status: z.enum(['ordered', 'in_transit', 'cancelled']) }) } }, async (req) => {
    const po = await db.query.purchaseOrders.findFirst({ where: and(eq(purchaseOrders.id, req.params.id), eq(purchaseOrders.orgId, req.auth.orgId)) })
    if (!po) throw notFound('Purchase order')
    if (['received', 'cancelled'].includes(po.status) || (po.status === 'pending_approval' && req.body.status !== 'cancelled')) throw conflict('bad_status', `PO is ${po.status}`)
    if (po.status === 'draft' && req.body.status === 'ordered' && po.subtotal > limitOf(req, 'po')) throw badRequest('over_limit', 'PO above your limit — submit it for approval')
    const [row] = await db.update(purchaseOrders).set({ status: req.body.status }).where(eq(purchaseOrders.id, po.id)).returning()
    return row
  })

  app.post('/purchase-orders/:id/receive', { preHandler: can('purchases', 'stock'), schema: { ...T, summary: 'Receiving dock / GRN: books stock at landed cost (freight + transport + customs allocated by value), updates average cost, raises AP bill.', params: uuidP, body: z.object({
    lines: z.array(z.object({ lineId: z.string().uuid(), qty: z.number().int().min(0) })).optional(), note: z.string().optional(),
  }) } }, async (req) =>
    db.transaction(async (tx) => {
      const po = await tx.query.purchaseOrders.findFirst({ where: and(eq(purchaseOrders.id, req.params.id), eq(purchaseOrders.orgId, req.auth.orgId)) })
      if (!po) throw notFound('Purchase order')
      if (!['ordered', 'in_transit', 'partial'].includes(po.status)) throw conflict('bad_status', `PO is ${po.status}`)
      const br = await tx.query.branches.findFirst({ where: eq(branches.id, po.branchId) })
      const lines = await tx.select({ l: poLines, productId: variants.productId }).from(poLines).innerJoin(variants, eq(variants.id, poLines.variantId)).where(eq(poLines.poId, po.id))
      const landedTotal = po.shipping + po.transport + po.customs
      let goods = 0; let landed = 0
      for (const { l, productId } of lines) {
        const open = l.qty - l.receivedQty
        const qty = Math.min(open, req.body.lines?.find((x) => x.lineId === l.id)?.qty ?? open)
        if (qty <= 0) continue
        const share = po.subtotal ? (l.unitCost * l.qty) / po.subtotal : 0
        const landedPerUnit = l.qty ? (landedTotal * share) / l.qty : 0
        const unitLanded = round2(l.unitCost + landedPerUnit)
        // weighted-average cost update
        const [p] = await tx.select({ cost: products.cost, onHand: sql<number>`coalesce((select sum(sl.qty) from stock_levels sl join variants v on v.id = sl.variant_id where v.product_id = ${productId}),0)::int` }).from(products).where(eq(products.id, productId))
        const onHand = Math.max(0, p!.onHand)
        const avg = round2((p!.cost * onHand + unitLanded * qty) / (onHand + qty))
        await tx.update(products).set({ cost: avg }).where(eq(products.id, productId))
        await moveStock(tx, { orgId: req.auth.orgId, variantId: l.variantId, branchId: po.branchId, type: 'purchase', qty, ref: po.number, unitCost: unitLanded, userId: req.auth.userId, note: req.body.note })
        await tx.update(poLines).set({ receivedQty: l.receivedQty + qty }).where(eq(poLines.id, l.id))
        goods += qty * l.unitCost; landed += qty * landedPerUnit
      }
      goods = round2(goods); landed = round2(landed)
      if (!goods) throw badRequest('nothing_received', 'Nothing left to receive')
      const after = await tx.select({ open: sql<number>`sum(qty - received_qty)::int` }).from(poLines).where(eq(poLines.poId, po.id))
      const status = (after[0]?.open ?? 0) > 0 ? 'partial' : 'received'
      await tx.update(purchaseOrders).set({ status }).where(eq(purchaseOrders.id, po.id))
      const sup = await tx.query.suppliers.findFirst({ where: eq(suppliers.id, po.supplierId) })
      await tx.update(suppliers).set({ balance: sql`${suppliers.balance} + ${goods}` }).where(eq(suppliers.id, po.supplierId))
      const billNo = await nextNumber(tx, req.auth.orgId, 'bill')
      await tx.insert(invoices).values({ orgId: req.auth.orgId, number: billNo, kind: 'ap', supplierId: po.supplierId, issuedOn: today(), dueOn: addDays(today(), termsDays(sup?.terms)), amount: goods, ref: po.number })
      await postJournal(tx, { orgId: req.auth.orgId, userId: req.auth.userId }, {
        memo: `GRN ${po.number} — ${sup?.name}`, ref: po.number, source: 'purchase', branchId: po.branchId,
        lines: [{ account: inventoryAccount(!!br?.isWarehouse), debit: round2(goods + landed) }, { account: ACC.ap, credit: goods }, ...(landed ? [{ account: ACC.accrued, credit: landed, memo: 'Freight, transport & customs' }] : [])],
      })
      await notify(tx, { orgId: req.auth.orgId, kind: 'stock', title: `Goods received · ${po.number}`, body: `${sup?.name} — $${goods} booked to stock`, roles: ['manager', 'accountant'], excludeUserId: req.auth.userId })
      await logActivity(tx, { orgId: req.auth.orgId, userId: req.auth.userId, action: 'Received goods', module: 'Purchasing', target: po.number })
      return { status, goods, landed, bill: billNo }
    }))

  app.post('/purchase-orders/:id/pay', { preHandler: can('purchases', 'accounting'), schema: { ...T, summary: 'Pay supplier against a PO (deposit or balance).', params: uuidP, body: z.object({ amount: z.number().positive(), method: payMethod, ref: z.string().optional() }) } }, async (req) =>
    db.transaction(async (tx) => {
      const po = await tx.query.purchaseOrders.findFirst({ where: and(eq(purchaseOrders.id, req.params.id), eq(purchaseOrders.orgId, req.auth.orgId)) })
      if (!po) throw notFound('Purchase order')
      return paySupplier(tx, req.auth.orgId, req.auth.userId, { supplierId: po.supplierId, amount: req.body.amount, method: req.body.method, ref: req.body.ref ?? po.number, poId: po.id })
    }))

  app.post('/suppliers/:id/pay', { preHandler: can('accounting', 'purchases'), schema: { ...T, summary: 'Pay a supplier balance (oldest bills first).', params: uuidP, body: z.object({ amount: z.number().positive(), method: payMethod, ref: z.string().optional() }) } }, async (req) =>
    db.transaction((tx) => paySupplier(tx, req.auth.orgId, req.auth.userId, { supplierId: req.params.id, ...req.body })))
}

export async function paySupplier(tx: DbOrTx, orgId: string, userId: string, p: { supplierId: string; amount: number; method: PayMethod; ref?: string; poId?: string }) {
  const sup = await tx.query.suppliers.findFirst({ where: and(eq(suppliers.id, p.supplierId), eq(suppliers.orgId, orgId)) })
  if (!sup) throw notFound('Supplier')
  // allocate to open AP bills, oldest first
  let left = p.amount
  const open = await tx.select().from(invoices).where(and(eq(invoices.orgId, orgId), eq(invoices.kind, 'ap'), eq(invoices.supplierId, sup.id), sql`${invoices.paid} < ${invoices.amount}`)).orderBy(asc(invoices.dueOn))
  for (const inv of open) {
    if (left <= 0) break
    const take = Math.min(left, round2(inv.amount - inv.paid))
    await tx.update(invoices).set({ paid: round2(inv.paid + take), status: round2(inv.paid + take) >= inv.amount ? 'paid' : 'partial' }).where(eq(invoices.id, inv.id))
    left = round2(left - take)
  }
  if (p.poId) await tx.update(purchaseOrders).set({ paid: sql`${purchaseOrders.paid} + ${p.amount}` }).where(eq(purchaseOrders.id, p.poId))
  await tx.update(suppliers).set({ balance: sql`${suppliers.balance} - ${p.amount}` }).where(eq(suppliers.id, sup.id))
  const number = await nextNumber(tx, orgId, 'payment')
  const [pay] = await tx.insert(payments).values({ orgId, number, direction: 'out', kind: 'supplier', method: p.method, amount: p.amount, party: sup.name, supplierId: sup.id, ref: p.ref, createdBy: userId }).returning()
  // money paid beyond open bills is a prepayment / deposit: still debit AP (supplier goes into debit balance)
  await postJournal(tx, { orgId, userId }, { memo: `Supplier payment — ${sup.name}`, ref: p.ref ?? number, source: 'purchase', lines: [{ account: ACC.ap, debit: p.amount }, { account: METHOD_ACCOUNT[p.method], credit: p.amount }] })
  return pay!
}

registerApprovalHandler('purchase', {
  async onApprove(tx, a, d) { await tx.update(purchaseOrders).set({ status: 'ordered' }).where(and(eq(purchaseOrders.id, a.entityId!), eq(purchaseOrders.orgId, d.orgId))) },
  async onReject(tx, a, d) { await tx.update(purchaseOrders).set({ status: 'cancelled' }).where(and(eq(purchaseOrders.id, a.entityId!), eq(purchaseOrders.orgId, d.orgId))) },
})
