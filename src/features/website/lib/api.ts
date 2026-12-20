/**
 * Mock of the public website API (`api/public/*`). Each function mirrors the real
 * endpoint contract so swapping to `fetch()` later is a one-line change.
 *   GET  /api/public/store-info
 *   POST /api/public/inquiries        (rate-limited + DOMPurify + Zod on the server)
 *   POST /api/tenants                  (free-trial onboarding)
 *   GET  /api/public/catalog
 *   GET  /api/public/products/:id
 */
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { CATALOG, PLANS, CONTACT } from '@website/data/site'
import { sombillApi } from '@/lib/sombill-api'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ───────── schemas (shared with the forms) ───────── */
export const BUSINESS_TYPES = ['retail', 'supermarket', 'fashion', 'shoes', 'electronics', 'wholesale', 'pharmacy', 'hardware', 'restaurant', 'other'] as const

export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'min2'),
  business: z.string().trim().min(2, 'min2'),
  phone: z.string().trim().regex(/^\+?[0-9 ]{7,16}$/, 'phone'),
  email: z.string().trim().email('email'),
  type: z.enum(['demo', 'sales', 'support', 'partnership']),
  branches: z.string(),
  message: z.string().trim().max(1000).optional(),
  preferred: z.string().optional(),
})
export type Inquiry = z.infer<typeof inquirySchema>

export const tenantSchema = z.object({
  business_name: z.string().trim().min(2, 'min2'),
  business_type: z.enum(BUSINESS_TYPES),
  city: z.string().trim().min(2, 'min2'),
  branches: z.number().int().min(1).max(200),
  owner_name: z.string().trim().min(3, 'min3'),
  email: z.string().trim().email('email'),
  phone: z.string().trim().regex(/^\+?[0-9 ]{7,16}$/, 'phone'),
  password: z.string().min(8, 'min8'),
  plan: z.enum(['starter', 'pro', 'enterprise']),
  billing: z.enum(['monthly', 'yearly']),
  currency: z.enum(['USD', 'SOS']),
  terms: z.literal(true, { errorMap: () => ({ message: 'terms' }) }),
})
export type TenantInput = z.infer<typeof tenantSchema>

/* ───────── endpoints (wired to live Fastify + Supabase PostgreSQL) ───────── */
export async function getStoreInfo() {
  try {
    return await sombillApi.get<{
      name: string
      contact: typeof CONTACT
      plans: Array<{ key: string; name: string; price_monthly: number; price_yearly: number }>
      trial_days: number
    }>('/public/store-info')
  } catch {
    return { name: 'SomBill ERP', contact: CONTACT, plans: PLANS.map((p) => ({ key: p.key, name: p.name, price_monthly: p.price, price_yearly: Math.round(p.price * 12 * 0.8) })), trial_days: 14 }
  }
}

export async function postInquiry(input: Inquiry) {
  const data = inquirySchema.parse(input)
  return sombillApi.post<{ id: string; number: string; status: 'new'; notified: string[]; received_at: string }>('/public/inquiries', data)
}

export async function postTenant(input: TenantInput) {
  const data = tenantSchema.parse(input)
  return sombillApi.post<{
    organization: { id: string; name: string; slug: string; plan: string; status: string; trial_ends: string }
    branch: { id: string; name: string; is_main: boolean }
    manager: { id: string; name: string; email: string; role: string }
    login_url: string
  }>('/public/tenants', data)
}

export async function getCatalog() { await wait(350); return CATALOG }
export async function getProduct(id: string) {
  await wait(300)
  const p = CATALOG.find((x) => x.id === id)
  if (!p) throw new Error('not_found')
  return p
}

/* ───────── hooks ───────── */
export const useStoreInfo = () => useQuery({ queryKey: ['store-info'], queryFn: getStoreInfo })
export const useCatalog = () => useQuery({ queryKey: ['catalog'], queryFn: getCatalog })
export const useProduct = (id: string) => useQuery({ queryKey: ['product', id], queryFn: () => getProduct(id), retry: false })
export const useInquiry = () => useMutation({ mutationFn: postInquiry })
export const useRegisterTenant = () => useMutation({ mutationFn: postTenant })
