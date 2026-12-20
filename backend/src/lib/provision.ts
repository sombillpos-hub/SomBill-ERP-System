import type { DbOrTx } from '../db/index.js'
import { accounts, branches, organizations, users } from '../db/schema.js'
import { DEFAULT_COA } from './coa.js'
import { hashSecret } from './crypto.js'
import { slugify } from './util.js'
import { sql } from 'drizzle-orm'

/** Create a new tenant: organization + main branch + owner + default chart of accounts. */
export async function provisionOrganization(tx: DbOrTx, input: {
  name: string; industry?: string; city: string; planId: 'starter' | 'pro' | 'enterprise'; billingCycle?: 'monthly' | 'yearly'
  baseCurrency?: 'USD' | 'SOS'; owner: { name: string; email: string; phone: string; password: string; pin?: string }
  status?: 'trial' | 'active'; code?: string; slug?: string
}) {
  const base = input.slug ?? slugify(input.name)
  const taken = await tx.select({ slug: organizations.slug }).from(organizations).where(sql`${organizations.slug} like ${base + '%'}`)
  let slug = base
  for (let i = 2; taken.some((t) => t.slug === slug); i++) slug = `${base}-${i}`
  const [{ n }] = (await tx.select({ n: sql<number>`count(*)::int` }).from(organizations)) as [{ n: number }]
  const [org] = await tx.insert(organizations).values({
    code: input.code ?? `TN-${String(1100 + n).padStart(5, '0')}`, name: input.name, slug, industry: input.industry ?? 'Retail', city: input.city,
    phone: input.owner.phone, email: input.owner.email, planId: input.planId, billingCycle: input.billingCycle ?? 'monthly', status: input.status ?? 'trial',
    baseCurrency: input.baseCurrency ?? 'USD', trialEndsAt: new Date(Date.now() + 14 * 864e5),
  }).returning()
  const [branch] = await tx.insert(branches).values({ orgId: org!.id, code: 'main', name: `${input.city} — Main Branch`, city: input.city, isMain: true }).returning()
  const [owner] = await tx.insert(users).values({
    orgId: org!.id, code: 'OWN-01', name: input.owner.name, email: input.owner.email.toLowerCase(), phone: input.owner.phone, role: 'owner', title: 'Owner',
    branchId: branch!.id, passwordHash: await hashSecret(input.owner.password), pinHash: input.owner.pin ? await hashSecret(input.owner.pin) : null,
  }).returning()
  await tx.insert(accounts).values(DEFAULT_COA.map((a) => ({
    orgId: org!.id, code: a.code, name: a.name, nameSo: a.so, type: a.type, parentCode: a.parent, isGroup: a.group, isSystem: a.system, contra: a.contra,
  })))
  return { organization: org!, branch: branch!, owner: owner! }
}
