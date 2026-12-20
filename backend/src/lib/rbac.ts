/**
 * Role-based access control. Permission keys mirror the Manager dashboard's
 * Employees → Permissions matrix (src/data/mock.ts PERMISSIONS) plus a few API-only ones.
 */
export const PERMISSIONS = [
  'pos', 'discount', 'returns', 'cost', 'products', 'stock', 'transfers', 'purchases', 'expenses', 'accounting',
  'payroll', 'reports', 'quotes', 'whatsapp',
  // API-level additions
  'customers', 'approvals', 'staff', 'branches', 'settings', 'activity',
] as const
export type Perm = (typeof PERMISSIONS)[number]
export type Role = 'super_admin' | 'owner' | 'manager' | 'cashier' | 'accountant' | 'inventory' | 'sales'

export const ROLE_PERMS: Record<Role, readonly Perm[]> = {
  super_admin: [],
  owner: PERMISSIONS,
  manager: PERMISSIONS,
  cashier: ['pos', 'discount', 'customers'],
  accountant: ['cost', 'expenses', 'accounting', 'payroll', 'reports', 'customers'],
  inventory: ['cost', 'products', 'stock', 'transfers', 'purchases'],
  sales: ['pos', 'discount', 'quotes', 'whatsapp', 'customers'],
}

/** Default approval limits (USD) per role; overridable per user via users.limits. */
export const ROLE_LIMITS: Record<Role, Record<string, number>> = {
  super_admin: {},
  owner: { discountPct: 100, expense: Infinity, journal: Infinity, adjust: Infinity, po: Infinity, credit: Infinity, approve: Infinity },
  manager: { discountPct: 30, expense: 5000, journal: 50000, adjust: 2000, po: 50000, credit: 20000, approve: 25000 },
  cashier: { discountPct: 5 },
  accountant: { expense: 1500, journal: 25000 },
  inventory: { adjust: 500, po: 15000 },
  sales: { discountPct: 8, credit: 3000 },
}

/** Which dashboard each role lands on (used by the login response). */
export const ROLE_HOME: Record<Role, string> = {
  super_admin: '/admin', owner: '/manager', manager: '/manager', cashier: '/pos', accountant: '/accounting', inventory: '/inventory', sales: '/sales',
}

export function effectivePerms(role: Role, override: string[] | null | undefined): string[] {
  return override && override.length ? override : [...ROLE_PERMS[role]]
}
export function effectiveLimits(role: Role, override: Record<string, number> | null | undefined): Record<string, number> {
  const base = { ...ROLE_LIMITS[role] }
  for (const [k, v] of Object.entries(override ?? {})) base[k] = v
  // JSON can't carry Infinity — use a large sentinel
  for (const k of Object.keys(base)) if (!Number.isFinite(base[k]!)) base[k] = 1e12
  return base
}
