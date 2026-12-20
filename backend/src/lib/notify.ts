import { and, eq, isNull } from 'drizzle-orm'
import type { DbOrTx } from '../db/index.js'
import { activityLogs, notifications, users } from '../db/schema.js'
import { emit } from './events.js'
import { effectivePerms, type Role } from './rbac.js'

export type NotifKind = 'sale' | 'stock' | 'payment' | 'approval' | 'system' | 'tenant' | 'billing' | 'security' | 'inquiry'

/**
 * Fan a notification out to users. Target by explicit userIds, by roles, or by permission
 * (anyone whose role grants it or whose per-user permission override includes it).
 */
export async function notify(tx: DbOrTx, n: {
  orgId: string | null; kind: NotifKind; title: string; body: string; link?: string
  userIds?: string[]; roles?: Role[]; perm?: string; branchId?: string | null; excludeUserId?: string
}) {
  const targets = new Set(n.userIds ?? [])
  if (n.roles?.length || n.perm) {
    const rows = await tx.select({ id: users.id, role: users.role, branchId: users.branchId, permissions: users.permissions })
      .from(users).where(and(n.orgId ? eq(users.orgId, n.orgId) : isNull(users.orgId), eq(users.status, 'active')))
    for (const u of rows) {
      const match = n.roles?.includes(u.role) || (n.perm && effectivePerms(u.role, u.permissions).includes(n.perm))
      if (!match) continue
      // branch-scoped staff only hear about their own branch; owners, managers and accountants see every branch
      if (n.branchId && u.branchId && u.branchId !== n.branchId && !['owner', 'manager', 'accountant'].includes(u.role)) continue
      targets.add(u.id)
    }
  }
  if (n.excludeUserId) targets.delete(n.excludeUserId)
  if (!targets.size) return []
  const rows = await tx.insert(notifications).values([...targets].map((userId) => ({ orgId: n.orgId, userId, kind: n.kind, title: n.title, body: n.body, link: n.link ?? null }))).returning()
  for (const r of rows) emit({ orgId: n.orgId, userId: r.userId, type: 'notification', data: r })
  return rows
}

export async function logActivity(tx: DbOrTx, a: {
  orgId: string | null; userId?: string | null; action: string; module: string; target?: string; severity?: 'info' | 'warning' | 'critical'; ip?: string; device?: string; meta?: Record<string, unknown>
}) {
  await tx.insert(activityLogs).values({ orgId: a.orgId, userId: a.userId ?? null, action: a.action, module: a.module, target: a.target ?? null, severity: a.severity ?? 'info', ip: a.ip ?? null, device: a.device ?? null, meta: a.meta ?? null })
}
