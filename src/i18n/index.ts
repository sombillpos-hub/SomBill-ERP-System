// Lightweight type-safe Somali & English (SO / EN) translation hook.
import { useUiStore } from '@/store/ui.store';
import { en, type TranslationDictionary } from './en';
import { so } from './so';

export type SupportedLanguage = 'en' | 'so';

const DICTIONARIES: Record<SupportedLanguage, TranslationDictionary> = {
  en,
  so,
};

export function useTranslation() {
  const language = useUiStore((state) => state.language);
  const setLanguage = useUiStore((state) => state.setLanguage);

  return {
    language,
    setLanguage,
    t: DICTIONARIES[language],
  };
}
