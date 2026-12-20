import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'dark' | 'light'
export type Lang = 'en' | 'so'

interface UIState {
  theme: Theme
  lang: Lang
  collapsed: boolean
  mobileNav: boolean
  cmdOpen: boolean
  region: string
  setTheme: (t: Theme) => void
  toggleTheme: () => void
  setLang: (l: Lang) => void
  toggleLang: () => void
  toggleCollapsed: () => void
  setMobileNav: (v: boolean) => void
  setCmdOpen: (v: boolean) => void
  setRegion: (r: string) => void
}

export const useUI = create<UIState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      lang: 'en',
      collapsed: false,
      mobileNav: false,
      cmdOpen: false,
      region: 'all',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === 'en' ? 'so' : 'en' }),
      toggleCollapsed: () => set({ collapsed: !get().collapsed }),
      setMobileNav: (mobileNav) => set({ mobileNav }),
      setCmdOpen: (cmdOpen) => set({ cmdOpen }),
      setRegion: (region) => set({ region }),
    }),
    { name: 'sombill-super-admin-ui-v2', partialize: (s) => ({ theme: s.theme, lang: s.lang, collapsed: s.collapsed, region: s.region }) },
  ),
)
