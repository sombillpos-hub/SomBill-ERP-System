/** Daily billing job — run from cron/systemd at ~06:00 EAT: `npx tsx scripts/billing-cron.ts [YYYY-MM-DD]` */
import { runDunning, runRenewals } from '../src/lib/billing.js'
import { sql } from '../src/db/index.js'
import { today } from '../src/lib/util.js'

const on = process.argv[2] ?? today()
try {
  console.info('renewals', await runRenewals(on))
  console.info('dunning', await runDunning(on))
} finally {
  await sql.end()
}
