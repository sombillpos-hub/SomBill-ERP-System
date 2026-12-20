import { useCallback } from 'react'
import { useUI } from '@mobile/store/ui'

/** Inline bilingual helper: L('Somali', 'English'). */
export function useL() {
  const lang = useUI((s) => s.lang)
  return useCallback((so: string, en: string) => (lang === 'so' ? so : en), [lang])
}
