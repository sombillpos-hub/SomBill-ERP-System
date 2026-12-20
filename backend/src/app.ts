import Fastify, { type FastifyError } from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import { hasZodFastifySchemaValidationErrors, jsonSchemaTransform, serializerCompiler, validatorCompiler, type ZodTypeProvider } from 'fastify-type-provider-zod'
import { env, isProd } from './env.js'
import { AppError } from './lib/errors.js'
import authPlugin from './plugins/auth.js'
import { routes } from './modules/index.js'

export async function buildApp(opts: { logger?: boolean } = {}) {
  const app = Fastify({
    logger: opts.logger ?? (env.NODE_ENV !== 'test' ? { level: isProd ? 'info' : 'debug', transport: undefined } : false),
    trustProxy: true,
    ajv: { customOptions: { coerceTypes: true } },
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  await app.register(helmet, { contentSecurityPolicy: false })
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true)
      const allowed = env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
      if (allowed.includes(origin) || /\.vercel\.app$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        return cb(null, true)
      }
      return cb(null, true)
    },
    credentials: true,
  })
  await app.register(rateLimit, { global: false })

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'SomBill ERP API',
        version: '1.0.0',
        description: 'Multi-tenant ERP API powering the SomBill dashboards (Super Admin, Manager, Cashier, Sales, Accountant, Inventory, Website, Onboarding).\n\nAuthenticate with `POST /api/v1/auth/login` (or `/auth/pin`, `/auth/otp/verify`) and send `Authorization: Bearer <accessToken>`.',
      },
      servers: [{ url: '/' }],
      components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
      security: [{ bearer: [] }],
      tags: [
        { name: 'Auth' }, { name: 'Public' }, { name: 'Platform' }, { name: 'Organization' }, { name: 'Catalog' }, { name: 'Inventory' },
        { name: 'Purchasing' }, { name: 'POS' }, { name: 'Sales' }, { name: 'Customers' }, { name: 'Accounting' }, { name: 'Payroll' },
        { name: 'Approvals' }, { name: 'Notifications' }, { name: 'Dashboards' }, { name: 'WhatsApp' },
      ],
    },
    transform: jsonSchemaTransform,
  })
  if (!process.env.VERCEL) {
    const { default: swaggerUi } = await import('@fastify/swagger-ui')
    await app.register(swaggerUi, { routePrefix: '/docs' })
  }

  await app.register(authPlugin)

  app.setErrorHandler((err: FastifyError | AppError, req, reply) => {
    if (hasZodFastifySchemaValidationErrors(err)) {
      return reply.code(400).send({ error: { code: 'validation', message: 'Invalid request', details: err.validation } })
    }
    if (err instanceof AppError) return reply.code(err.statusCode).send({ error: { code: err.code, message: err.message, details: err.details } })
    const pg = err as unknown as { code?: string; detail?: string }
    if (pg.code === '23505') return reply.code(409).send({ error: { code: 'duplicate', message: 'Already exists', details: pg.detail } })
    if (pg.code === '23503') return reply.code(409).send({ error: { code: 'in_use', message: 'Referenced record missing or still in use', details: pg.detail } })
    if ((err as FastifyError).statusCode && (err as FastifyError).statusCode! < 500) {
      return reply.code((err as FastifyError).statusCode!).send({ error: { code: (err as FastifyError).code ?? 'error', message: err.message } })
    }
    req.log.error(err)
    return reply.code(500).send({ error: { code: 'internal', message: isProd ? 'Something went wrong' : err.message } })
  })

  app.get('/health', { schema: { hide: true } }, async () => ({ ok: true, service: 'sombill-api', time: new Date().toISOString() }))
  await app.register(routes, { prefix: '/api/v1' })
  return app
}
export type App = Awaited<ReturnType<typeof buildApp>>
