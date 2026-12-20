import { useCallback } from 'react'
import { useUI } from '@super-admin/store/ui'
import { en, type TKey } from './en'
import { so } from './so'

const dicts = { en, so }

export function useT() {
  const lang = useUI((s) => s.lang)
  return useCallback((key: TKey) => dicts[lang][key] ?? en[key] ?? key, [lang])
}

export type { TKey }
