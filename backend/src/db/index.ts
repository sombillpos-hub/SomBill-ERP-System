import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { env } from '../env.js'
import * as schema from './schema.js'

const isSupabase = /supabase\.(co|com)/.test(env.DATABASE_URL)

export const sql = postgres(env.DATABASE_URL, {
  max: 10,
  ssl: isSupabase ? 'require' : undefined,
  prepare: isSupabase ? false : undefined,
  onnotice: () => {},
  // raw `db.execute(sql\`…\`)` rows come back camelCased with numbers, same shape as query-builder rows
  transform: { column: { from: postgres.toCamel } },
  types: { numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number.parseFloat(x) } },
})
export const db = drizzle(sql, { schema })
export type DB = typeof db
/** A transaction handle — same API as `db`. */
export type Tx = Parameters<Parameters<DB['transaction']>[0]>[0]
export type DbOrTx = DB | Tx
export { schema }
