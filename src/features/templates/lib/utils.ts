import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...i: ClassValue[]) => twMerge(clsx(i))

export const SOS_RATE = 25700
export const usd = (n: number, dp = 2) => `$${n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`
export const num = (n: number, dp = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
export const sos = (nUsd: number) => `${Math.round((nUsd * SOS_RATE) / 100) * 100 > 0 ? (Math.round((nUsd * SOS_RATE) / 100) * 100).toLocaleString('en-US') : 0} SOS`

const SO_MONTHS = ['Jan', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Lul', 'Ogo', 'Seb', 'Okt', 'Nof', 'Dis']
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const fdate = (iso: string, lang: 'so' | 'en') => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${String(d).padStart(2, '0')} ${(lang === 'so' ? SO_MONTHS : EN_MONTHS)[m - 1]} ${y}`
}

/* ───────── amount in words (EN + Somali) ───────── */
const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function en999(n: number): string {
  const h = Math.floor(n / 100), r = n % 100
  const parts: string[] = []
  if (h) parts.push(`${EN_ONES[h]} hundred`)
  if (r) parts.push(r < 20 ? EN_ONES[r] : EN_TENS[Math.floor(r / 10)] + (r % 10 ? '-' + EN_ONES[r % 10] : ''))
  return parts.join(' and ')
}
export function wordsEn(n: number): string {
  if (n === 0) return 'zero'
  const scales: [number, string][] = [[1e6, 'million'], [1e3, 'thousand']]
  const out: string[] = []
  let rest = n
  for (const [v, w] of scales) if (rest >= v) { out.push(`${en999(Math.floor(rest / v))} ${w}`); rest %= v }
  if (rest) out.push(en999(rest))
  return out.join(' ')
}
const SO_ONES = ['eber', 'kow', 'laba', 'saddex', 'afar', 'shan', 'lix', 'toddoba', 'siddeed', 'sagaal']
const SO_TENS = ['', 'toban', 'labaatan', 'soddon', 'afartan', 'konton', 'lixdan', 'toddobaatan', 'siddeetan', 'sagaashan']
function so99(n: number): string {
  const t = Math.floor(n / 10), o = n % 10
  if (!t) return SO_ONES[o]
  if (!o) return SO_TENS[t]
  return `${SO_ONES[o]} iyo ${SO_TENS[t]}`
}
function so999(n: number): string {
  const h = Math.floor(n / 100), r = n % 100
  const parts: string[] = []
  if (h) parts.push(h === 1 ? 'boqol' : `${SO_ONES[h]} boqol`)
  if (r) parts.push(so99(r))
  return parts.join(' iyo ')
}
export function wordsSo(n: number): string {
  if (n === 0) return 'eber'
  const out: string[] = []
  let rest = n
  if (rest >= 1e6) { const m = Math.floor(rest / 1e6); out.push(m === 1 ? 'malyan' : `${so999(m)} malyan`); rest %= 1e6 }
  if (rest >= 1e3) { const k = Math.floor(rest / 1e3); out.push(k === 1 ? 'kun' : `${so999(k)} kun`); rest %= 1e3 }
  if (rest) out.push(so999(rest))
  return out.join(' iyo ')
}
export function amountWords(v: number, lang: 'so' | 'en') {
  const d = Math.floor(v), c = Math.round((v - d) * 100)
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  if (lang === 'so') return cap(`${wordsSo(d)} doolar${c ? ` iyo ${wordsSo(c)} senti` : ''} oo keliya`)
  return cap(`${wordsEn(d)} US dollars${c ? ` and ${wordsEn(c)} cents` : ''} only`)
}
