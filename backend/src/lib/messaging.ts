/**
 * Outbound messaging providers (OTP + WhatsApp). The default "console" providers log
 * to stdout so the whole system runs offline; plug in Hormuud SMS / WhatsApp Cloud API
 * credentials via env to go live.
 */
import { env } from '../env.js'

export interface SendResult { ok: boolean; providerId?: string; error?: string }

export async function sendOtp(destination: string, channel: 'sms' | 'whatsapp' | 'email', code: string): Promise<SendResult> {
  const text = `SomBill: koodhkaagu waa ${code}. Wuxuu dhacayaa 5 daqiiqo. / Your code is ${code}.`
  if (env.OTP_PROVIDER === 'console' || channel === 'email') {
    console.info(`[otp] → ${channel}:${destination} ${code}`)
    return { ok: true, providerId: 'console' }
  }
  if (env.OTP_PROVIDER === 'whatsapp' || channel === 'whatsapp') return sendWhatsApp(destination, text)
  // Hormuud / Telesom SMS gateway — fill in your aggregator's HTTP API here.
  console.warn('[otp] hormuud provider not configured; logging instead', destination, code)
  return { ok: true, providerId: 'console' }
}

export async function sendWhatsApp(phone: string, body: string): Promise<SendResult> {
  if (env.WHATSAPP_PROVIDER === 'console' || !env.WHATSAPP_TOKEN || !env.WHATSAPP_PHONE_ID) {
    console.info(`[whatsapp] → ${phone}: ${body.slice(0, 120)}`)
    return { ok: true, providerId: `console-${Date.now()}` }
  }
  const res = await fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: phone.replace(/[^0-9]/g, ''), type: 'text', text: { body } }),
  })
  if (!res.ok) return { ok: false, error: `whatsapp ${res.status}` }
  const json = (await res.json()) as { messages?: { id: string }[] }
  return { ok: true, providerId: json.messages?.[0]?.id }
}

/** Fill {{placeholders}} in a template body. */
export const renderTemplate = (body: string, vars: Record<string, string | number>) => body.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(vars[k] ?? ''))
