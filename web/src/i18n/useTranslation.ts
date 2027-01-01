import { useSyncExternalStore } from 'react';
import { createPersistentStore } from '../utils/persistentStore';
import { LOCALES, messages, patternTitles, type Locale, type MessageKey } from './messages';

export const LOCALE_STORAGE_KEY = 'design-bible-locale';

const store = createPersistentStore<Locale>(
  LOCALE_STORAGE_KEY,
  (text) => LOCALES.find(({ id }) => id === text)?.id ?? 'en',
  (locale) => locale,
);

export const setLocale = store.set;

export function useTranslation() {
  const locale = useSyncExternalStore(store.subscribe, store.get);

  return {
    locale,
    /** Plain text, for attributes. Prefer `<Text>` for visible text. */
    t: (key: MessageKey, values: Record<string, string | number> = {}): string =>
      messages[locale][key].replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name])),
    /** `fallback` is the English title. */
    patternTitle: (slug: string, fallback: string): string =>
      locale === 'en' ? fallback : (patternTitles[locale][slug] ?? fallback),
  };
}
