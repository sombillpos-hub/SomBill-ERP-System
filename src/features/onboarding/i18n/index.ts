import { useCallback } from 'react'
import { useUI } from '@onboarding/store/ui'
import { en, type TKey } from './en'
import { so } from './so'

const dicts = { en, so }

/** Dictionary lookup for shared website strings (nav, footer, common). */
export function useT() {
  const lang = useUI((s) => s.lang)
  return useCallback((key: TKey) => dicts[lang][key] ?? en[key] ?? key, [lang])
}

/** Inline bilingual helper for page copy: L('Somali', 'English'). */
export function useL() {
  const lang = useUI((s) => s.lang)
  return useCallback((so: string, en: string) => (lang === 'so' ? so : en), [lang])
}

export type { TKey }
