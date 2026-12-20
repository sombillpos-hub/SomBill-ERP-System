import { and, eq, sql } from 'drizzle-orm'
import type { DbOrTx } from '../db/index.js'
import { docSequences } from '../db/schema.js'

/** Default document number formats. Matches the numbering used across the dashboards. */
export const SEQ_DEFAULTS: Record<string, { prefix: string; start: number; pad: number }> = {
  sale: { prefix: 'INV-26', start: 4821, pad: 4 },
  quote: { prefix: 'QT-26', start: 311, pad: 3 },
  po: { prefix: 'PO-26', start: 181, pad: 3 },
  transfer: { prefix: 'TR-26', start: 97, pad: 3 },
  journal: { prefix: 'JE-', start: 921, pad: 4 },
  expense: { prefix: 'EXP-', start: 313, pad: 3 },
  payment: { prefix: 'PAY-', start: 7721, pad: 4 },
  return: { prefix: 'RT-', start: 1, pad: 4 },
  shift: { prefix: 'SH-', start: 3121, pad: 4 },
  payroll: { prefix: 'PR-', start: 1, pad: 4 },
  approval: { prefix: 'AP-', start: 8, pad: 1 },
  customer: { prefix: 'C-', start: 3001, pad: 4 },
  product: { prefix: 'P-', start: 37, pad: 4 },
  supplier: { prefix: 'S-', start: 9, pad: 2 },
  count: { prefix: 'CNT-', start: 1, pad: 3 },
  invoice: { prefix: 'AR-', start: 1, pad: 4 },
  bill: { prefix: 'AP-B', start: 1, pad: 4 },
  deal: { prefix: 'DL-', start: 1, pad: 3 },
  adjust: { prefix: 'ADJ-', start: 401, pad: 3 },
}

/** Atomically allocate the next document number (e.g. INV-264821) for an org. */
export async function nextNumber(tx: DbOrTx, orgId: string, key: keyof typeof SEQ_DEFAULTS | string): Promise<string> {
  const d = SEQ_DEFAULTS[key] ?? { prefix: `${key.toUpperCase()}-`, start: 1, pad: 4 }
  await tx.insert(docSequences).values({ orgId, key, prefix: d.prefix, next: d.start, pad: d.pad }).onConflictDoNothing()
  const [row] = await tx.update(docSequences).set({ next: sql`${docSequences.next} + 1` })
    .where(and(eq(docSequences.orgId, orgId), eq(docSequences.key, key)))
    .returning({ n: sql<number>`${docSequences.next} - 1`, prefix: docSequences.prefix, pad: docSequences.pad })
  return `${row!.prefix}${String(row!.n).padStart(row!.pad, '0')}`
}
