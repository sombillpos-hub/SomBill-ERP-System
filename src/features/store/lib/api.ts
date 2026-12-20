/**
 * Mock of the public storefront API. Each function mirrors the real endpoint contract,
 * so swapping to fetch() later is a one-line change per call.
 *   GET  /api/store/hodan-fashion/catalog          (public, cached 60s, reads live ERP stock)
 *   GET  /api/store/hodan-fashion/products/:slug
 *   POST /api/store/hodan-fashion/otp             { phone }          → sends a 6-digit SMS/WhatsApp code
 *   POST /api/store/hodan-fashion/otp/verify      { phone, code }
 *   POST /api/store/hodan-fashion/orders          (Zod-validated; reserves stock; creates a POS "online" sale)
 *   POST /api/store/hodan-fashion/pay/push        { order, wallet, phone }  → Hormuud / Telesom / Somtel USSD push
 *   GET  /api/store/hodan-fashion/orders/:id      (tracking — phone must match)
 */
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { PRODUCTS, getProduct } from '@store/data/store'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const contactSchema = z.object({
  name: z.string().trim().min(3, 'name'),
  phone: z.string().trim().regex(/^\+?[0-9 ]{9,16}$/, 'phone'),
  email: z.string().trim().email('email').optional().or(z.literal('')),
})
export const orderSchema = z.object({
  customer: contactSchema,
  method: z.enum(['delivery', 'pickup']),
  zoneId: z.string().optional(),
  address: z.string().optional(),
  branch: z.string(),
  pay: z.enum(['evc', 'zaad', 'edahab', 'whatsapp', 'cod']),
  lines: z.array(z.object({ pid: z.string(), ci: z.number(), size: z.string(), qty: z.number().int().min(1) })).min(1),
}).refine((o) => o.method === 'pickup' || (o.zoneId && (o.address ?? '').trim().length >= 6), { message: 'address', path: ['address'] })

export async function fetchCatalog() { await wait(280); return PRODUCTS }
export async function fetchProduct(slug: string) {
  await wait(220)
  const p = getProduct(slug)
  if (!p) throw new Error('not_found')
  return p
}
export async function sendOtp(phone: string) { await wait(700); return { sent: true, channel: 'sms+whatsapp', phone, expires_in: 300 } }
export async function verifyOtp(_phone: string, code: string) { await wait(600); if (code.length !== 6) throw new Error('bad_code'); return { ok: true } }
/** Simulated USSD push: the wallet operator sends a prompt to the phone; we poll until it's approved. */
export async function pushPayment(wallet: string, phone: string, amount: number) {
  await wait(900)
  return { ref: `${wallet.toUpperCase()}-${Math.floor(10_000_000 + Math.random() * 89_999_999)}`, phone, amount, status: 'pending' as const }
}

export const useCatalog = () => useQuery({ queryKey: ['catalog'], queryFn: fetchCatalog, staleTime: 60_000 })
export const useProduct = (slug: string) => useQuery({ queryKey: ['product', slug], queryFn: () => fetchProduct(slug), retry: false })
