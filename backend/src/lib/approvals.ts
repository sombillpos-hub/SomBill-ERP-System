/**
 * Generic approval workflow. A module that needs sign-off creates an approval row
 * (with the full payload needed to apply the change later) and registers a handler.
 * When a manager approves in the Approvals Center, the handler applies the change in
 * the same transaction and the requester is notified.
 */
import type { DbOrTx } from '../db/index.js'
import { approvals } from '../db/schema.js'
import { nextNumber } from './seq.js'
import { notify } from './notify.js'
import { emit } from './events.js'

export type ApprovalKind = 'return' | 'discount' | 'transfer' | 'expense' | 'credit' | 'price' | 'journal' | 'stock_adjust' | 'purchase' | 'payroll' | 'order'
type Row = typeof approvals.$inferSelect
export interface ApprovalHandler {
  onApprove: (tx: DbOrTx, a: Row, decider: { userId: string; orgId: string }) => Promise<void>
  onReject?: (tx: DbOrTx, a: Row, decider: { userId: string; orgId: string }) => Promise<void>
}
const handlers = new Map<ApprovalKind, ApprovalHandler>()
export const registerApprovalHandler = (kind: ApprovalKind, h: ApprovalHandler) => handlers.set(kind, h)
export const approvalHandler = (kind: ApprovalKind) => handlers.get(kind)

/** Permission a decider needs, per kind. Managers/owners can decide everything. */
export const APPROVAL_PERM: Record<ApprovalKind, string> = {
  return: 'returns', discount: 'approvals', transfer: 'transfers', expense: 'expenses', credit: 'approvals', price: 'products',
  journal: 'accounting', stock_adjust: 'approvals', purchase: 'approvals', payroll: 'approvals', order: 'approvals',
}

export async function createApproval(tx: DbOrTx, a: {
  orgId: string; kind: ApprovalKind; title: string; detail?: string; amount?: number; entityType?: string; entityId?: string
  payload?: Record<string, unknown>; branchId?: string | null; requestedBy: string; urgent?: boolean
}) {
  const number = await nextNumber(tx, a.orgId, 'approval')
  const [row] = await tx.insert(approvals).values({
    orgId: a.orgId, number, kind: a.kind, title: a.title, detail: a.detail ?? null, amount: a.amount ?? 0, entityType: a.entityType ?? null,
    entityId: a.entityId ?? null, payload: a.payload ?? {}, branchId: a.branchId ?? null, requestedBy: a.requestedBy, urgent: a.urgent ?? false,
    requiredPerm: APPROVAL_PERM[a.kind],
  }).returning()
  await notify(tx, {
    orgId: a.orgId, kind: 'approval', title: a.title, body: a.detail ?? 'Approval requested', link: `/approvals/${row!.id}`,
    roles: ['owner', 'manager'], perm: APPROVAL_PERM[a.kind] === 'approvals' ? undefined : APPROVAL_PERM[a.kind], branchId: a.branchId, excludeUserId: a.requestedBy,
  })
  emit({ orgId: a.orgId, type: 'approval.created', data: row })
  return row!
}
