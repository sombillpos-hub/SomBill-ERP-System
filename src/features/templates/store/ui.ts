import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type DocLang = 'so' | 'en' | 'bi'
export type Ink = 'full' | 'eco' | 'mono'
export type Stamp = 'none' | 'paid' | 'copy' | 'draft' | 'approved' | 'overdue'

export interface DocOpts {
  lang: DocLang
  ink: Ink
  stamp: Stamp
  dual: boolean // show SOS equivalent
  width: 80 | 58 // thermal receipt
  labelKind: 'sheet' | 'roll' // product labels
  qr: boolean
}

interface UI {
  lang: 'so' | 'en'
  theme: 'dark' | 'light'
  zoom: number // 0 = fit
  opts: DocOpts
  setLang: (l: 'so' | 'en') => void
  toggleTheme: () => void
  setZoom: (z: number) => void
  setOpt: <K extends keyof DocOpts>(k: K, v: DocOpts[K]) => void
}

export const defaultOpts: DocOpts = { lang: 'en', ink: 'full', stamp: 'none', dual: true, width: 80, labelKind: 'sheet', qr: true }

export const useUI = create<UI>()(
  persist(
    (set, get) => ({
      lang: 'en',
      theme: 'light',
      zoom: 0,
      opts: defaultOpts,
      setLang: (lang) => set({ lang, opts: { ...defaultOpts, ...get().opts, lang } }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setZoom: (zoom) => set({ zoom }),
      setOpt: (k, v) => set((s) => ({ opts: { ...s.opts, [k]: v } })),
    }),
    { name: 'sombill-print-studio-v2' },
  ),
)

export const useL = () => {
  const lang = useUI((s) => s.lang)
  return (so: string, en: string) => (lang === 'so' ? so : en)
}
