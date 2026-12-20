import { buildApp } from './app.js'
import { env } from './env.js'
import { sql } from './db/index.js'

const app = await buildApp()
try {
  await app.listen({ port: env.PORT, host: '0.0.0.0' })
  app.log.info(`SomBill API ready → http://localhost:${env.PORT}/docs`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, async () => { await app.close(); await sql.end(); process.exit(0) })
