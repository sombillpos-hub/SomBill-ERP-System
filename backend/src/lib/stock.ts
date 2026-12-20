import { and, eq, sql } from 'drizzle-orm'
import type { DbOrTx } from '../db/index.js'
import { stockLevels, stockMovements } from '../db/schema.js'
import { badRequest } from './errors.js'

type MoveType = 'sale' | 'purchase' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'damaged' | 'return' | 'count' | 'opening'

/**
 * Apply a signed stock change for one variant at one branch and write the movement ledger row.
 * Uses an upsert + row lock so concurrent POS terminals can't oversell.
 */
export async function moveStock(tx: DbOrTx, m: {
  orgId: string; variantId: string; branchId: string; type: MoveType; qty: number; ref?: string; note?: string; userId?: string | null; unitCost?: number; allowNegative?: boolean
}) {
  if (m.qty === 0) return null
  await tx.insert(stockLevels).values({ orgId: m.orgId, variantId: m.variantId, branchId: m.branchId, qty: 0 }).onConflictDoNothing()
  const [row] = await tx.update(stockLevels).set({ qty: sql`${stockLevels.qty} + ${m.qty}` })
    .where(and(eq(stockLevels.variantId, m.variantId), eq(stockLevels.branchId, m.branchId)))
    .returning({ qty: stockLevels.qty })
  const balance = row!.qty
  if (balance < 0 && !m.allowNegative) throw badRequest('insufficient_stock', `Not enough stock (short by ${-balance})`, { variantId: m.variantId, branchId: m.branchId, short: -balance })
  await tx.insert(stockMovements).values({
    orgId: m.orgId, variantId: m.variantId, branchId: m.branchId, type: m.type, qty: m.qty, balanceAfter: balance,
    ref: m.ref ?? null, note: m.note ?? null, userId: m.userId ?? null, unitCost: m.unitCost ?? null,
  })
  return balance
}
