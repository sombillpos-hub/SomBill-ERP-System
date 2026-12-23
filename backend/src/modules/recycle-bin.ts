/** Soft-delete Recycle Bin API: list, archive, 1-click restore, bulk restore, and permanent purge. */
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { and, desc, eq, inArray, isNull } from 'drizzle-orm'
import { db } from '../db/index.js'
import { customers, products, recycleBin, suppliers, users } from '../db/schema.js'
import { notFound } from '../lib/errors.js'
import { logActivity } from '../lib/notify.js'

async function restoreEntityRecord(item: typeof recycleBin.$inferSelect) {
  const isUuid = z.string().uuid().safeParse(item.entityId).success
  if (!isUuid) return
  if (item.entityType === 'product') {
    await db.update(products).set({ status: 'active' }).where(eq(products.id, item.entityId))
  } else if (item.entityType === 'customer') {
    await db.update(customers).set({ status: 'active' }).where(eq(customers.id, item.entityId))
  } else if (item.entityType === 'supplier') {
    await db.update(suppliers).set({ status: 'active' }).where(eq(suppliers.id, item.entityId))
  } else if (item.entityType === 'employee') {
    await db.update(users).set({ status: 'active' }).where(eq(users.id, item.entityId))
  }
}

export const recycleBinRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook('onRequest', app.authenticate)
  const T = { tags: ['RecycleBin'] }

  app.get('/', {
    schema: {
      ...T,
      summary: 'List active soft-deleted records in the Recycle Bin for the current organization.',
      querystring: z.object({ entityType: z.string().optional(), includeRestored: z.coerce.boolean().optional() }),
    },
  }, async (req) => {
    const orgFilter = req.auth.role === 'super_admin' ? undefined : eq(recycleBin.orgId, req.auth.orgId)
    const where = and(
      orgFilter,
      req.query.entityType ? eq(recycleBin.entityType, req.query.entityType) : undefined,
      req.query.includeRestored ? undefined : isNull(recycleBin.restoredAt),
    )
    const items = await db.select().from(recycleBin).where(where).orderBy(desc(recycleBin.deletedAt)).limit(250)
    return { items }
  })

  app.post('/', {
    schema: {
      ...T,
      summary: 'Archive a soft-deleted record into the Recycle Bin.',
      body: z.object({
        entityType: z.string().min(1),
        entityId: z.string().min(1),
        label: z.string().min(1),
        subtitle: z.string().optional(),
        module: z.string().min(1),
        payload: z.record(z.string(), z.unknown()).optional(),
      }),
    },
  }, async (req, reply) => {
    const b = req.body
    const [row] = await db.insert(recycleBin).values({
      orgId: req.auth.orgId || null,
      branchId: req.auth.branchId,
      entityType: b.entityType,
      entityId: b.entityId,
      label: b.label,
      subtitle: b.subtitle ?? null,
      module: b.module,
      payload: b.payload ?? {},
      deletedBy: req.auth.userId,
      deletedByName: req.auth.name,
    }).returning()
    await logActivity(db, {
      orgId: req.auth.orgId || null,
      userId: req.auth.userId,
      action: `Moved ${b.entityType} to Recycle Bin`,
      module: b.module,
      target: b.label,
      severity: 'warning',
      ip: req.ip,
    })
    reply.code(201)
    return row
  })

  app.post('/:id/restore', {
    schema: { ...T, summary: 'Restore a single item from the Recycle Bin.', params: z.object({ id: z.string().uuid() }) },
  }, async (req) => {
    const orgFilter = req.auth.role === 'super_admin' ? undefined : eq(recycleBin.orgId, req.auth.orgId)
    const item = await db.query.recycleBin.findFirst({ where: and(eq(recycleBin.id, req.params.id), orgFilter) })
    if (!item) throw notFound('Recycle bin item')
    await restoreEntityRecord(item)
    const [updated] = await db.update(recycleBin)
      .set({ restoredAt: new Date(), restoredBy: req.auth.userId })
      .where(eq(recycleBin.id, item.id))
      .returning()
    await logActivity(db, {
      orgId: req.auth.orgId || null,
      userId: req.auth.userId,
      action: `Restored ${item.entityType} from Recycle Bin`,
      module: item.module,
      target: item.label,
      severity: 'info',
      ip: req.ip,
    })
    return updated
  })

  app.post('/bulk-restore', {
    schema: { ...T, summary: 'Restore multiple items from the Recycle Bin in one call.', body: z.object({ ids: z.array(z.string().uuid()).min(1) }) },
  }, async (req) => {
    const orgFilter = req.auth.role === 'super_admin' ? undefined : eq(recycleBin.orgId, req.auth.orgId)
    const rows = await db.select().from(recycleBin).where(and(inArray(recycleBin.id, req.body.ids), orgFilter, isNull(recycleBin.restoredAt)))
    for (const item of rows) {
      await restoreEntityRecord(item)
    }
    if (rows.length > 0) {
      await db.update(recycleBin)
        .set({ restoredAt: new Date(), restoredBy: req.auth.userId })
        .where(inArray(recycleBin.id, rows.map((r) => r.id)))
      await logActivity(db, {
        orgId: req.auth.orgId || null,
        userId: req.auth.userId,
        action: `Bulk restored ${rows.length} items from Recycle Bin`,
        module: 'Recycle Bin',
        severity: 'info',
        ip: req.ip,
      })
    }
    return { restored: rows.length }
  })

  app.delete('/:id', {
    schema: { ...T, summary: 'Permanently delete an item from the Recycle Bin.', params: z.object({ id: z.string().uuid() }) },
  }, async (req) => {
    const orgFilter = req.auth.role === 'super_admin' ? undefined : eq(recycleBin.orgId, req.auth.orgId)
    const [deleted] = await db.delete(recycleBin).where(and(eq(recycleBin.id, req.params.id), orgFilter)).returning()
    if (!deleted) throw notFound('Recycle bin item')
    await logActivity(db, {
      orgId: req.auth.orgId || null,
      userId: req.auth.userId,
      action: `Permanently purged ${deleted.entityType}`,
      module: deleted.module,
      target: deleted.label,
      severity: 'critical',
      ip: req.ip,
    })
    return { ok: true, id: deleted.id }
  })
}
