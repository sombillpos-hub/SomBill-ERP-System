/** Shared sale engine: used by POS checkout, wholesale orders, quotation conversion and approved orders. */
import { and, eq, inArray, sql } from 'drizzle-orm'
import type { DbOrTx } from '../db/index.js'
import { branches, customers, invoices, organizations, payments, products, saleLines, salePayments, sales, shifts, variants } from '../db/schema.js'
import { badRequest, forbidden, notFound } from '../lib/errors.js'
import { ACC, inventoryAccount, METHOD_ACCOUNT, postJournal, type PayMethod } from '../lib/ledger.js'
import { notify } from '../lib/notify.js'
import { nextNumber } from '../lib/seq.js'
import { moveStock } from '../lib/stock.js'
import { addDays, round2, today } from '../lib/util.js'

export interface SaleInput {
  branchId: string; customerId?: string | null; type: 'retail' | 'wholesale'; channel?: 'pos' | 'wholesale' | 'online'
  lines: { variantId: string; qty: number; unitPrice?: number; discount?: number }[]
  discount?: number; payments: { method: PayMethod; amount: number; tendered?: number; phone?: string; ref?: string }[]
  note?: string; clientRef?: string; dueDays?: number
}
export interface SaleActor { orgId: string; userId: string; limits: Record<string, number>; role: string; overrideBy?: string | null }

export async function createSale(tx: DbOrTx, actor: SaleActor, input: SaleInput) {
  const { orgId } = actor
  if (input.clientRef) {
    const dup = await tx.query.sales.findFirst({ where: and(eq(sales.orgId, orgId), eq(sales.clientRef, input.clientRef)) })
    if (dup) return { sale: dup, duplicate: true }
  }
  const org = (await tx.query.organizations.findFirst({ where: eq(organizations.id, orgId) }))!
  const br = await tx.query.branches.findFirst({ where: and(eq(branches.id, input.branchId), eq(branches.orgId, orgId)) })
  if (!br) throw notFound('Branch')
  const cust = input.customerId ? await tx.query.customers.findFirst({ where: and(eq(customers.id, input.customerId), eq(customers.orgId, orgId)) }) : null
  if (input.customerId && !cust) throw notFound('Customer')

  const vids = [...new Set(input.lines.map((l) => l.variantId))]
  const vrows = await tx.select({ v: variants, p: products }).from(variants).innerJoin(products, eq(products.id, variants.productId)).where(and(eq(variants.orgId, orgId), inArray(variants.id, vids)))
  const vm = new Map(vrows.map((r) => [r.v.id, r]))
  if (vm.size !== vids.length) throw badRequest('variant_missing', 'One or more items do not exist')

  // price lines
  let gross = 0; let lineDiscounts = 0; let cost = 0
  const priced = input.lines.map((l) => {
    const { v, p } = vm.get(l.variantId)!
    const list = v.priceOverride ?? (input.type === 'wholesale' ? p.wholesale : p.price)
    const unit = l.unitPrice ?? list
    const disc = round2((l.discount ?? 0) + Math.max(0, list - unit) * l.qty)
    const lineTotal = round2(unit * l.qty - (l.discount ?? 0))
    gross += list * l.qty; lineDiscounts += disc; cost += p.cost * l.qty
    return { ...l, unit, disc, lineTotal, list, v, p }
  })
  gross = round2(gross); cost = round2(cost)
  const cartDiscount = round2(input.discount ?? 0)
  const totalDiscount = round2(lineDiscounts + cartDiscount)
  const net = round2(gross - totalDiscount)
  if (net < 0) throw badRequest('negative_total', 'Discount larger than the sale')
  const tax = round2(net * (org.taxRate ?? 0))
  const total = round2(net + tax)

  // discount authority
  const pct = gross ? (totalDiscount / gross) * 100 : 0
  if (pct > (actor.limits.discountPct ?? 0) + 1e-9 && actor.role !== 'owner' && !actor.overrideBy) {
    throw Object.assign(forbidden(`Discount ${pct.toFixed(1)}% is above your limit of ${actor.limits.discountPct ?? 0}% — manager override needed`), { code: 'discount_over_limit', details: { pct: round2(pct), limit: actor.limits.discountPct ?? 0 } })
  }

  // tenders
  const credit = round2(input.payments.filter((p) => p.method === 'credit').reduce((a, p) => a + p.amount, 0))
  const paidNow = round2(input.payments.filter((p) => p.method !== 'credit').reduce((a, p) => a + p.amount, 0))
  if (round2(paidNow + credit) < total - 0.004 && !cust) throw badRequest('underpaid', `Payments (${round2(paidNow + credit)}) are less than the total (${total}) — select a customer to put the balance on credit`)
  if (round2(paidNow + credit) > total + 0.004) throw badRequest('overpaid', 'Applied payments exceed the total; record cash given in `tendered` to compute change')
  const onAccount = round2(total - paidNow)
  if (onAccount > 0) {
    if (!cust) throw badRequest('customer_required', 'A customer is required for credit sales')
    if (round2(cust.balance + onAccount) > cust.creditLimit && actor.role !== 'owner' && !actor.overrideBy) {
      throw Object.assign(forbidden(`Credit limit exceeded: balance $${cust.balance} + $${onAccount} > limit $${cust.creditLimit}`), { code: 'credit_limit', details: { balance: cust.balance, limit: cust.creditLimit } })
    }
  }

  const shift = input.type === 'retail' ? await tx.query.shifts.findFirst({ where: and(eq(shifts.userId, actor.userId), eq(shifts.status, 'open')) }) : undefined
  const number = await nextNumber(tx, orgId, 'sale')
  const [sale] = await tx.insert(sales).values({
    orgId, number, branchId: br.id, shiftId: shift?.id ?? null, customerId: cust?.id ?? null, userId: actor.userId, channel: input.channel ?? (input.type === 'wholesale' ? 'wholesale' : 'pos'), type: input.type,
    status: onAccount > 0 ? 'partial' : 'completed', subtotal: gross, discount: totalDiscount, tax, total, paid: paidNow, cost, currency: org.baseCurrency, note: input.note, clientRef: input.clientRef,
  }).returning()
  await tx.insert(saleLines).values(priced.map((l) => ({
    saleId: sale!.id, variantId: l.variantId, productId: l.p.id, description: `${l.p.name}${l.v.color || l.v.size ? ` (${[l.v.color, l.v.size].filter(Boolean).join(' / ')})` : ''}`,
    qty: l.qty, unitPrice: l.unit, discount: l.disc, unitCost: l.p.cost, lineTotal: l.lineTotal,
  })))
  if (input.payments.length) await tx.insert(salePayments).values(input.payments.map((p) => ({ saleId: sale!.id, ...p })))
  for (const l of priced) await moveStock(tx, { orgId, variantId: l.variantId, branchId: br.id, type: 'sale', qty: -l.qty, ref: number, userId: actor.userId, unitCost: l.p.cost })

  // payments register (cash book) + shift drawer totals
  for (const p of input.payments.filter((x) => x.method !== 'credit')) {
    const pn = await nextNumber(tx, orgId, 'payment')
    await tx.insert(payments).values({ orgId, number: pn, direction: 'in', kind: 'sale', method: p.method, amount: p.amount, party: cust?.name ?? 'Walk-in customer', customerId: cust?.id ?? null, ref: number, phone: p.phone, createdBy: actor.userId })
  }
  if (shift) {
    const cash = round2(input.payments.filter((p) => p.method === 'cash').reduce((a, p) => a + p.amount, 0))
    const mobile = round2(input.payments.filter((p) => ['evc', 'zaad', 'edahab', 'sahal'].includes(p.method)).reduce((a, p) => a + p.amount, 0))
    await tx.update(shifts).set({ cashSales: sql`${shifts.cashSales} + ${cash}`, mobileExpected: sql`${shifts.mobileExpected} + ${mobile}` }).where(eq(shifts.id, shift.id))
  }
  if (onAccount > 0) {
    await tx.update(customers).set({ balance: sql`${customers.balance} + ${onAccount}` }).where(eq(customers.id, cust!.id))
    const invNo = await nextNumber(tx, orgId, 'invoice')
    await tx.insert(invoices).values({ orgId, number: invNo, kind: 'ar', customerId: cust!.id, issuedOn: today(), dueOn: addDays(today(), input.dueDays ?? 30), amount: onAccount, ref: number })
  }

  // ledger
  const byMethod = new Map<string, number>()
  for (const p of input.payments.filter((x) => x.method !== 'credit')) byMethod.set(METHOD_ACCOUNT[p.method], round2((byMethod.get(METHOD_ACCOUNT[p.method]) ?? 0) + p.amount))
  if (onAccount > 0) byMethod.set(ACC.ar, round2((byMethod.get(ACC.ar) ?? 0) + onAccount))
  await postJournal(tx, { orgId, userId: actor.userId }, {
    memo: `${input.type === 'wholesale' ? 'Wholesale' : 'Retail'} sale ${number}${cust ? ` — ${cust.name}` : ''}`, ref: number, source: input.type === 'wholesale' ? 'sales' : 'pos', branchId: br.id,
    lines: [
      ...[...byMethod].map(([account, debit]) => ({ account, debit })),
      { account: input.type === 'wholesale' ? ACC.wholesale : ACC.retail, credit: net },
      ...(tax ? [{ account: ACC.salesTax, credit: tax }] : []),
      ...(cost ? [{ account: ACC.cogs, debit: cost }, { account: inventoryAccount(br.isWarehouse), credit: cost }] : []),
    ],
  })
  if (total >= 1000) await notify(tx, { orgId, kind: 'sale', title: input.type === 'wholesale' ? 'Big wholesale sale' : 'Big sale', body: `${cust?.name ?? 'Walk-in'} — $${total.toLocaleString('en-US')} at ${br.name}`, roles: ['owner', 'manager'], excludeUserId: actor.userId })
  const change = round2(input.payments.reduce((a, p) => a + Math.max(0, (p.tendered ?? p.amount) - p.amount), 0))
  return { sale: sale!, duplicate: false, change, fx: { currency: org.secondCurrency, rate: org.fxRate, total: Math.round(total * org.fxRate) } }
}
