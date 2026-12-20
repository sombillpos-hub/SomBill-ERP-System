export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
export const today = () => new Date().toISOString().slice(0, 10)
export const addDays = (d: string, n: number) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
export function paginate(q: { page?: number; pageSize?: number }) {
  const pageSize = Math.min(Math.max(q.pageSize ?? 50, 1), 500)
  const page = Math.max(q.page ?? 1, 1)
  return { limit: pageSize, offset: (page - 1) * pageSize, page, pageSize }
}
