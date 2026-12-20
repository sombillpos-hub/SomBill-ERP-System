/**
 * Double-entry posting engine. Every business event (POS sale, GRN, expense, payroll…)
 * calls postJournal() inside the same DB transaction as the event, so the ledger can
 * never drift from operations. Balances are always derived from journal_lines.
 */
import { and, eq, inArray, sql, gte, lte } from 'drizzle-orm'
import type { DbOrTx } from '../db/index.js'
import { accounts, journalLines, journals, organizations } from '../db/schema.js'
import { badRequest } from './errors.js'
import { nextNumber } from './seq.js'
import { round2, today } from './util.js'

export type PayMethod = 'cash' | 'evc' | 'zaad' | 'edahab' | 'sahal' | 'bank' | 'card' | 'credit'

/** System account codes (seeded by the default chart of accounts). */
export const ACC = {
  cash: '1010', pettyCash: '1011', evc: '1020', zaad: '1021', edahab: '1022', sahal: '1023', bank: '1030', bank2: '1031',
  ar: '1110', staffAdvances: '1150', invShops: '1210', invWarehouse: '1220',
  ap: '2010', salariesPayable: '2100', customerDeposits: '2200', salesTax: '2400', accrued: '2500',
  capital: '3010', retained: '3020',
  retail: '4010', wholesale: '4020', otherIncome: '4030', returns: '4040',
  cogs: '5010', landed: '5020', salaries: '6020', shrinkage: '6100',
} as const

export const METHOD_ACCOUNT: Record<PayMethod, string> = {
  cash: ACC.cash, evc: ACC.evc, zaad: ACC.zaad, edahab: ACC.edahab, sahal: ACC.sahal, bank: ACC.bank, card: ACC.bank, credit: ACC.ar,
}
export const EXPENSE_ACCOUNT: Record<string, string> = {
  rent: '6010', salaries: '6020', utilities: '6030', marketing: '6040', transport: '6050', telecom: '6060', maintenance: '6070', bank_fees: '6080', misc: '6100',
}
export const inventoryAccount = (isWarehouse: boolean) => (isWarehouse ? ACC.invWarehouse : ACC.invShops)

export interface JLineInput { account: string; debit?: number; credit?: number; memo?: string; branchId?: string | null }
export interface JournalInput {
  date?: string; memo: string; ref?: string | null; source?: string; status?: 'draft' | 'pending_approval' | 'posted'
  branchId?: string | null; lines: JLineInput[]; reversalOf?: string
}

export function checkBalanced(lines: JLineInput[]) {
  const dr = round2(lines.reduce((a, l) => a + (l.debit ?? 0), 0))
  const cr = round2(lines.reduce((a, l) => a + (l.credit ?? 0), 0))
  if (lines.length < 2) throw badRequest('journal_lines', 'A journal needs at least two lines')
  if (dr <= 0) throw badRequest('journal_zero', 'Journal total must be greater than zero')
  if (Math.abs(dr - cr) > 0.004) throw badRequest('journal_unbalanced', `Debits (${dr}) must equal credits (${cr})`, { debit: dr, credit: cr })
  for (const l of lines) if ((l.debit ?? 0) < 0 || (l.credit ?? 0) < 0) throw badRequest('journal_negative', 'Debit/credit amounts cannot be negative')
  return dr
}

export async function postJournal(tx: DbOrTx, ctx: { orgId: string; userId?: string | null }, input: JournalInput) {
  // collapse zero lines
  const lines = input.lines.filter((l) => round2(l.debit ?? 0) !== 0 || round2(l.credit ?? 0) !== 0)
  checkBalanced(lines)
  const date = input.date ?? today()
  const org = await tx.query.organizations.findFirst({ where: eq(organizations.id, ctx.orgId), columns: { settings: true } })
  const closed = (org?.settings as { closedThrough?: string } | undefined)?.closedThrough
  if (closed && date <= closed) throw badRequest('period_closed', `The books are closed through ${closed}. Post in an open period or reopen it.`)
  const codes = [...new Set(lines.map((l) => l.account))]
  const accs = await tx.select({ id: accounts.id, code: accounts.code, isGroup: accounts.isGroup, active: accounts.active })
    .from(accounts).where(and(eq(accounts.orgId, ctx.orgId), inArray(accounts.code, codes)))
  const byCode = new Map(accs.map((a) => [a.code, a]))
  for (const c of codes) {
    const a = byCode.get(c)
    if (!a) throw badRequest('account_missing', `Account ${c} does not exist`)
    if (a.isGroup) throw badRequest('account_group', `Account ${c} is a group account and cannot be posted to`)
    if (!a.active) throw badRequest('account_inactive', `Account ${c} is inactive`)
  }
  const number = await nextNumber(tx, ctx.orgId, 'journal')
  const [j] = await tx.insert(journals).values({
    orgId: ctx.orgId, number, date, memo: input.memo, ref: input.ref ?? null, source: input.source ?? 'manual',
    status: input.status ?? 'posted', branchId: input.branchId ?? null, createdBy: ctx.userId ?? null, reversalOf: input.reversalOf ?? null,
  }).returning()
  await tx.insert(journalLines).values(lines.map((l) => ({
    journalId: j!.id, accountId: byCode.get(l.account)!.id, debit: round2(l.debit ?? 0), credit: round2(l.credit ?? 0), memo: l.memo ?? null, branchId: l.branchId ?? input.branchId ?? null,
  })))
  return j!
}

/** Net balance per account code, in each account's normal direction (debit for asset/expense). */
export async function accountBalances(tx: DbOrTx, orgId: string, opts: { from?: string; to?: string; branchId?: string } = {}) {
  const conds = [eq(journals.orgId, orgId), inArray(journals.status, ['posted', 'reversed'])]
  if (opts.from) conds.push(gte(journals.date, opts.from))
  if (opts.to) conds.push(lte(journals.date, opts.to))
  if (opts.branchId) conds.push(eq(journalLines.branchId, opts.branchId))
  const rows = await tx.select({
    accountId: journalLines.accountId,
    debit: sql<string>`sum(${journalLines.debit})`, credit: sql<string>`sum(${journalLines.credit})`,
  }).from(journalLines).innerJoin(journals, eq(journals.id, journalLines.journalId)).where(and(...conds)).groupBy(journalLines.accountId)
  const accs = await tx.select().from(accounts).where(eq(accounts.orgId, orgId)).orderBy(accounts.code)
  const sums = new Map(rows.map((r) => [r.accountId, { debit: Number(r.debit), credit: Number(r.credit) }]))
  const leaf = accs.map((a) => {
    const s = sums.get(a.id) ?? { debit: 0, credit: 0 }
    const debitNormal = a.type === 'asset' || a.type === 'expense'
    return { ...a, debit: round2(s.debit), credit: round2(s.credit), balance: round2(debitNormal ? s.debit - s.credit : s.credit - s.debit) }
  })
  // roll leaf balances into their group parents
  const total = (code: string): number => leaf.filter((x) => x.parentCode === code).reduce((s, x) => s + (x.isGroup ? total(x.code) : x.balance), 0)
  return leaf.map((a) => (a.isGroup ? { ...a, balance: round2(total(a.code)) } : a))
}
export type BalanceRow = Awaited<ReturnType<typeof accountBalances>>[number]
export const sumType = (rows: BalanceRow[], type: string) => round2(rows.filter((r) => !r.isGroup && r.type === type).reduce((a, r) => a + r.balance, 0))
