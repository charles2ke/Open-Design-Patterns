import { EXAMPLE_LANGUAGES, type ExampleLanguage } from '../data/pattern-examples';
import { readStorage, writeStorage } from './storage';

export const LANGUAGE_STORAGE_KEY = 'design-bible-example-language';

/** The example language the reader last chose, or the first one. */
export function loadPreferredLanguage(): ExampleLanguage {
  const stored = readStorage(LANGUAGE_STORAGE_KEY);
  return EXAMPLE_LANGUAGES.find(({ id }) => id === stored)?.id ?? EXAMPLE_LANGUAGES[0].id;
}

export function savePreferredLanguage(language: ExampleLanguage): void {
  writeStorage(LANGUAGE_STORAGE_KEY, language);
}
