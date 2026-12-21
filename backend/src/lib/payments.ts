/**
 * Payment gateways used to collect SomBill subscription fees.
 *
 *  - Mobile money (EVC Plus, Zaad, Sahal, e-Dahab) is a USSD push: the customer gets a prompt on
 *    their phone, enters their wallet PIN, and the gateway answers (synchronously or via webhook).
 *  - Cards go through a hosted/tokenised processor; banks are recorded as pending and confirmed
 *    by a Super Admin (or a bank webhook).
 *
 * PAYMENT_DRIVER=simulator (default, also used by tests) settles instantly; a phone number ending
 * in 0000 is declined with "insufficient balance" so failure paths can be demoed.
 * PAYMENT_DRIVER=waafipay calls the WaafiPay gateway (Hormuud: EVC Plus / Zaad / Sahal / e-Dahab).
 * The request below follows WaafiPay's API_PURCHASE shape; confirm field names against the
 * merchant documentation you receive with your WaafiPay credentials before going live.
 */
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto'

export type PayKind = 'evc' | 'zaad' | 'edahab' | 'sahal' | 'card' | 'bank'
export interface ChargeRequest { kind: PayKind; msisdn?: string | null; token?: string | null; amount: number; currency: 'USD'; reference: string; description: string }
export interface ChargeResult { status: 'succeeded' | 'failed' | 'pending'; provider: string; providerRef?: string; failureCode?: string; failureMessage?: string }

export const MOBILE: PayKind[] = ['evc', 'zaad', 'edahab', 'sahal']

const env = (k: string) => process.env[k] ?? ''
const driver = () => (env('PAYMENT_DRIVER') || 'simulator') as 'simulator' | 'waafipay'

/** Normalise Somali MSISDNs to 2526XXXXXXXX. */
export function normalizeMsisdn(v: string) {
  const d = v.replace(/\D/g, '')
  if (d.startsWith('252')) return d
  if (d.startsWith('0')) return '252' + d.slice(1)
  return '252' + d
}

async function simulate(r: ChargeRequest): Promise<ChargeResult> {
  const ref = `${r.kind.toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`
  if (r.kind === 'bank') return { status: 'pending', provider: 'bank', providerRef: ref }
  const digits = (r.msisdn ?? r.token ?? '').replace(/\D/g, '')
  if (digits.endsWith('0000')) return { status: 'failed', provider: 'simulator', providerRef: ref, failureCode: 'insufficient_funds', failureMessage: 'Insufficient wallet balance' }
  return { status: 'succeeded', provider: 'simulator', providerRef: ref }
}

async function waafipay(r: ChargeRequest): Promise<ChargeResult> {
  if (r.kind === 'bank') return { status: 'pending', provider: 'bank' }
  if (r.kind === 'card') return { status: 'failed', provider: 'card', failureCode: 'not_configured', failureMessage: 'Card processor not configured' }
  const body = {
    schemaVersion: '1.0', requestId: randomUUID(), timestamp: new Date().toISOString(), channelName: 'WEB', serviceName: 'API_PURCHASE',
    serviceParams: {
      merchantUid: env('WAAFIPAY_MERCHANT_UID'), apiUserId: env('WAAFIPAY_API_USER_ID'), apiKey: env('WAAFIPAY_API_KEY'), paymentMethod: 'mwallet_account',
      payerInfo: { accountNo: normalizeMsisdn(r.msisdn ?? '') },
      transactionInfo: { referenceId: r.reference, invoiceId: r.reference, amount: r.amount.toFixed(2), currency: r.currency, description: r.description },
    },
  }
  const res = await fetch(env('WAAFIPAY_URL') || 'https://api.waafipay.net/asm', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(90_000) })
  const j = (await res.json().catch(() => ({}))) as { responseCode?: string; responseMsg?: string; params?: { transactionId?: string; state?: string } }
  const ok = j.responseCode === '2001' && (j.params?.state ?? 'APPROVED') === 'APPROVED'
  return ok
    ? { status: 'succeeded', provider: 'waafipay', providerRef: j.params?.transactionId }
    : { status: 'failed', provider: 'waafipay', providerRef: j.params?.transactionId, failureCode: j.responseCode ?? String(res.status), failureMessage: j.responseMsg ?? 'Payment declined' }
}

/** Collect money. Never throws for a declined payment — the result says what happened. */
export async function charge(r: ChargeRequest): Promise<ChargeResult> {
  if (MOBILE.includes(r.kind) && !r.msisdn) return { status: 'failed', provider: 'validation', failureCode: 'msisdn_required', failureMessage: 'Phone number required for mobile money' }
  try {
    return driver() === 'waafipay' ? await waafipay(r) : await simulate(r)
  } catch (e) {
    return { status: 'failed', provider: driver(), failureCode: 'gateway_error', failureMessage: (e as Error).message }
  }
}

/** Verifies `x-sombill-signature: sha256=<hex>` on gateway webhooks (HMAC of the raw JSON body). */
export function verifyWebhook(rawBody: string, signature: string | undefined) {
  const secret = env('PAYMENT_WEBHOOK_SECRET')
  if (!secret) return process.env.NODE_ENV !== 'production'
  if (!signature) return false
  const expected = 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected), b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}
