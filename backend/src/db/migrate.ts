import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { db, sql } from './index.js'

await migrate(db, { migrationsFolder: new URL('../../drizzle', import.meta.url).pathname })
console.info('✓ migrations applied')
await sql.end()
