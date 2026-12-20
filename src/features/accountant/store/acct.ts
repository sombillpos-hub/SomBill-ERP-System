import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  SEED_ACCOUNTS, SEED_JOURNALS, SEED_EXPENSES, SEED_SHIFTS, SEED_INVOICES, BANK_STATEMENT, SEED_CLOSE, TYPE_META, ME, TODAY, CAT_ACCOUNT,
  buildPayLines, shiftVariance, isBalanced, daysBetween,
  type Acc, type Journal, type JLine, type AExpense, type Shift, type Invoice, type StmtLine, type PayLine, type CloseTask, type JSource,
} from '@accountant/data/acct'
import { sombillApi } from '@/lib/sombill-api'

export interface RunState { id: string; period: string; step: number; status: 'draft' | 'pending_approval' | 'approved' | 'paid'; paidOn?: string }

interface AcctState {
  accounts: Acc[]
  journals: Journal[]
  expenses: AExpense[]
  shifts: Shift[]
  invoices: Invoice[]
  statement: StmtLine[]
  payLines: PayLine[]
  run: RunState
  close: CloseTask[]
  closedDec: boolean
  addAccount: (a: Acc) => void
  toggleAccount: (code: string) => void
  addJournal: (j: Omit<Journal, 'id'>) => Journal
  postJournal: (id: string) => void
  reverseJournal: (id: string) => void
  addExpense: (e: Omit<AExpense, 'id' | 'posted'>) => void
  setExpenseStatus: (id: string, s: AExpense['status']) => void
  verifyReceipt: (id: string) => void
  approveShift: (id: string) => void
  flagShift: (id: string, note: string) => void
  recordSettlement: (invId: string, amount: number, account: string) => void
  matchLine: (id: string, je?: string) => void
  bookStatementLine: (id: string, account: string) => void
  importStatement: (lines: Omit<StmtLine, 'id' | 'status'>[]) => void
  transfer: (from: string, to: string, amount: number, memo: string) => void
  updatePayLine: (empId: string, patch: Partial<PayLine>) => void
  setRunStep: (step: number) => void
  payRun: (account: string) => void
  toggleTask: (id: string) => void
  closePeriod: () => void
  reset: () => void
}

let seq = 1100
const nextId = (js: Journal[]) => { while (js.some((j) => j.id === `JE-${seq}`)) seq++; return `JE-${seq++}` }

/** Apply a posted journal to account balances (normal-balance aware). */
function apply(accounts: Acc[], lines: JLine[], sign = 1): Acc[] {
  return accounts.map((a) => {
    const ls = lines.filter((l) => l.account === a.code)
    if (!ls.length) return a
    const debitNormal = TYPE_META[a.type].normal === 'debit'
    const delta = ls.reduce((s, l) => s + (debitNormal ? l.debit - l.credit : l.credit - l.debit), 0)
    return { ...a, balance: +(a.balance + sign * delta).toFixed(2) }
  })
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const net = (l: PayLine) => l.base + l.allowance + l.overtime + l.bonus - l.advance - l.deduction

const seed = () => ({
  accounts: SEED_ACCOUNTS, journals: SEED_JOURNALS, expenses: SEED_EXPENSES, shifts: SEED_SHIFTS, invoices: SEED_INVOICES, statement: BANK_STATEMENT,
  payLines: buildPayLines(), run: { id: 'PR-2612', period: 'Dec 2026', step: 1, status: 'draft' as const }, close: SEED_CLOSE, closedDec: false,
})

export const useAcct = create<AcctState>()(
  persist(
    (set, get) => {
      const post = (j: Omit<Journal, 'id'>): Journal => {
        const journal: Journal = { ...j, id: nextId(get().journals) }
        set((s) => ({ journals: [journal, ...s.journals], accounts: journal.status === 'posted' ? apply(s.accounts, journal.lines) : s.accounts }))
        return journal
      }
      return {
        ...seed(),
        addAccount: (a) => {
          set((s) => ({ accounts: [...s.accounts, a].sort((x, y) => x.code.localeCompare(y.code)) }))
          void sombillApi.post('/accounting/accounts', { code: a.code, name: a.name, nameSo: a.so, type: a.type, subType: a.group }).catch(() => {})
        },
        toggleAccount: (code) => set((s) => ({ accounts: s.accounts.map((a) => (a.code === code ? { ...a, active: !a.active } : a)) })),
        addJournal: (j) => {
          const created = post(j)
          void sombillApi.post('/accounting/journals', {
            date: j.date,
            memo: j.memo,
            reference: j.ref,
            postNow: j.status === 'posted',
            lines: j.lines.map((l) => ({ accountCode: l.account, debit: l.debit, credit: l.credit })),
          }).catch(() => {})
          return created
        },
        postJournal: (id) => set((s) => {
          const j = s.journals.find((x) => x.id === id)
          if (!j || j.status === 'posted' || j.status === 'reversed' || !isBalanced(j.lines)) return {}
          return { journals: s.journals.map((x) => (x.id === id ? { ...x, status: 'posted' } : x)), accounts: apply(s.accounts, j.lines) }
        }),
        reverseJournal: (id) => {
          const j = get().journals.find((x) => x.id === id)
          if (!j || j.status !== 'posted') return
          set((s) => ({ journals: s.journals.map((x) => (x.id === id ? { ...x, status: 'reversed' } : x)) }))
          post({ date: TODAY, memo: `Reversal of ${j.id} — ${j.memo}`, ref: j.id, source: j.source, status: 'posted', by: ME.name, reversalOf: j.id, lines: j.lines.map((l) => ({ ...l, debit: l.credit, credit: l.debit })) })
        },
        addExpense: (e) => {
          set((s) => ({ expenses: [{ ...e, id: `EXP-${340 + s.expenses.length}`, posted: false }, ...s.expenses] }))
          void sombillApi.post('/expenses', {
            category: e.category,
            vendor: e.vendor,
            description: e.description,
            amount: e.amount,
            method: e.method,
            date: e.date,
          }).catch(() => {})
        },
        setExpenseStatus: (id, st) => {
          const e = get().expenses.find((x) => x.id === id)
          if (!e) return
          set((s) => ({ expenses: s.expenses.map((x) => (x.id === id ? { ...x, status: st, posted: st === 'approved' } : x)) }))
          if (st === 'approved' && !e.posted) {
            const cr = e.method === 'cash' ? '1011' : e.method === 'evc' ? '1020' : e.method === 'zaad' ? '1021' : e.method === 'edahab' ? '1022' : '1030'
            post({ date: TODAY, memo: `Expense — ${e.description} (${e.vendor})`, ref: e.id, source: 'expense', status: 'posted', by: ME.name, attachments: e.receipt === 'missing' ? 0 : 1, lines: [{ account: CAT_ACCOUNT[e.category], debit: e.amount, credit: 0, branch: e.branch }, { account: cr, debit: 0, credit: e.amount }] })
          }
        },
        verifyReceipt: (id) => set((s) => ({ expenses: s.expenses.map((x) => (x.id === id ? { ...x, receipt: 'verified' } : x)) })),
        approveShift: (id) => {
          const sh = get().shifts.find((x) => x.id === id)
          if (!sh) return
          set((s) => ({ shifts: s.shifts.map((x) => (x.id === id ? { ...x, status: 'approved', note: undefined } : x)) }))
          const v = shiftVariance(sh)
          if (v !== 0) post({ date: TODAY, memo: `Cash ${v < 0 ? 'short' : 'over'} — ${sh.cashier} · ${sh.drawer}`, ref: sh.id, source: 'pos', status: 'posted', by: ME.name,
            lines: v < 0 ? [{ account: '6100', debit: -v, credit: 0, branch: sh.branch }, { account: '1010', debit: 0, credit: -v, branch: sh.branch }] : [{ account: '1010', debit: v, credit: 0, branch: sh.branch }, { account: '4030', debit: 0, credit: v, branch: sh.branch }] })
        },
        flagShift: (id, note) => set((s) => ({ shifts: s.shifts.map((x) => (x.id === id ? { ...x, status: 'flagged', note } : x)) })),
        recordSettlement: (invId, amount, account) => {
          const inv = get().invoices.find((x) => x.id === invId)
          if (!inv || amount <= 0) return
          set((s) => ({ invoices: s.invoices.map((x) => {
            if (x.id !== invId) return x
            const paid = Math.min(x.amount, x.paid + amount)
            return { ...x, paid, status: paid >= x.amount ? 'paid' : daysBetween(x.due, TODAY) > 0 ? 'overdue' : 'partial' }
          }) }))
          const src: JSource = inv.kind === 'ar' ? 'sales' : 'purchase'
          post({ date: TODAY, memo: inv.kind === 'ar' ? `Receipt — ${inv.party}` : `Supplier payment — ${inv.party}`, ref: inv.id, source: src, status: 'posted', by: ME.name,
            lines: inv.kind === 'ar' ? [{ account, debit: amount, credit: 0 }, { account: '1110', debit: 0, credit: amount }] : [{ account: '2010', debit: amount, credit: 0 }, { account, debit: 0, credit: amount }] })
        },
        matchLine: (id, je) => set((s) => ({ statement: s.statement.map((l) => (l.id === id ? { ...l, status: 'matched', match: je ?? l.suggested ?? l.match } : l)) })),
        bookStatementLine: (id, account) => {
          const l = get().statement.find((x) => x.id === id)
          if (!l) return
          const j = post({ date: l.date, memo: `Bank: ${l.desc}`, ref: l.id, source: 'bank', status: 'posted', by: ME.name,
            lines: l.amount < 0 ? [{ account, debit: -l.amount, credit: 0 }, { account: '1030', debit: 0, credit: -l.amount }] : [{ account: '1030', debit: l.amount, credit: 0 }, { account, debit: 0, credit: l.amount }] })
          set((s) => ({ statement: s.statement.map((x) => (x.id === id ? { ...x, status: 'matched', match: j.id } : x)) }))
        },
        importStatement: (lines) => set((s) => ({ statement: [...lines.map((l, i) => ({ ...l, id: `BS-${pad2(s.statement.length + i + 1)}`, status: 'unmatched' as const })), ...s.statement] })),
        transfer: (from, to, amount, memo) => { post({ date: TODAY, memo, ref: 'TRF', source: 'bank', status: 'posted', by: ME.name, lines: [{ account: to, debit: amount, credit: 0 }, { account: from, debit: 0, credit: amount }] }) },
        updatePayLine: (empId, patch) => set((s) => ({ payLines: s.payLines.map((l) => { if (l.empId !== empId) return l; const n = { ...l, ...patch }; return { ...n, net: net(n) } }) })),
        setRunStep: (step) => set((s) => ({ run: { ...s.run, step, status: step >= 3 ? 'approved' : step === 2 ? 'pending_approval' : 'draft' } })),
        payRun: (account) => {
          const { payLines, run } = get()
          if (run.status === 'paid') return
          const gross = payLines.reduce((a, l) => a + l.base + l.allowance + l.overtime + l.bonus, 0)
          const adv = payLines.reduce((a, l) => a + l.advance, 0)
          const ded = payLines.reduce((a, l) => a + l.deduction, 0)
          post({ date: TODAY, memo: `Payroll run ${run.period}`, ref: run.id, source: 'payroll', status: 'posted', by: ME.name,
            lines: [{ account: '6020', debit: gross - ded, credit: 0 }, { account: '1150', debit: 0, credit: adv }, { account, debit: 0, credit: gross - ded - adv }].filter((l) => l.debit || l.credit) })
          set((s) => ({ run: { ...s.run, step: 4, status: 'paid', paidOn: TODAY }, close: s.close.map((c) => (c.id === 'c8' ? { ...c, done: true } : c)) }))
        },
        toggleTask: (id) => set((s) => ({ close: s.close.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) })),
        closePeriod: () => {
          set({ closedDec: true })
          void sombillApi.post('/accounting/close', { period: '2026-12' }).catch(() => {})
        },
        reset: () => set(seed()),
      }
    },
    { name: 'sombill-accountant-data-v1' },
  ),
)
