import { execSync } from 'node:child_process'

/** Fresh, seeded test database for every run. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'postgres://sombill:sombill@localhost:5432/sombill_test'
  execSync('npx tsx seed/index.ts --reset', { stdio: 'inherit', env: { ...process.env, DATABASE_URL: url } })
}
