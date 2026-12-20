/** Writes openapi.json (OpenAPI 3) from the live route schemas. */
import { writeFileSync } from 'node:fs'
import { buildApp } from '../src/app.js'
import { sql } from '../src/db/index.js'

const app = await buildApp({ logger: false })
await app.ready()
const spec = app.swagger()
writeFileSync(new URL('../openapi.json', import.meta.url), JSON.stringify(spec, null, 2))
console.info(`✓ openapi.json — ${Object.keys((spec as { paths: object }).paths).length} paths`)
await app.close(); await sql.end()
