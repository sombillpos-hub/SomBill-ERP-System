import type { FastifyPluginAsync } from 'fastify'
import { accountingRoutes } from './accounting.js'
import { aiRoutes } from './ai.js'
import { approvalRoutes } from './approvals.js'
import { authRoutes } from './auth.js'
import { billingAdminRoutes, billingRoutes } from './billing.js'
import { catalogRoutes } from './catalog.js'
import { dashboardRoutes } from './dashboards.js'
import { inventoryRoutes } from './inventory.js'
import { orgRoutes } from './org.js'
import { payrollRoutes } from './payroll.js'
import { platformRoutes } from './platform.js'
import { publicRoutes } from './public.js'
import { purchasingRoutes } from './purchasing.js'
import { recycleBinRoutes } from './recycle-bin.js'
import { salesRoutes } from './sales.js'

/** All API routes, mounted under /api/v1. */
export const routes: FastifyPluginAsync = async (app) => {
  await app.register(authRoutes, { prefix: '/auth' })
  await app.register(publicRoutes, { prefix: '/public' })
  await app.register(platformRoutes, { prefix: '/platform' })
  await app.register(billingAdminRoutes, { prefix: '/platform/billing' })
  await app.register(billingRoutes, { prefix: '/billing' })
  await app.register(orgRoutes)
  await app.register(catalogRoutes, { prefix: '/catalog' })
  await app.register(inventoryRoutes, { prefix: '/inventory' })
  await app.register(purchasingRoutes)
  await app.register(salesRoutes)
  await app.register(accountingRoutes)
  await app.register(payrollRoutes)
  await app.register(approvalRoutes)
  await app.register(recycleBinRoutes, { prefix: '/recycle-bin' })
  await app.register(aiRoutes, { prefix: '/ai' })
  await app.register(dashboardRoutes)
}
