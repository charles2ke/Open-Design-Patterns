import type { MessageKey } from '../i18n/messages';
import { useTranslation } from '../i18n/useTranslation';

interface LocalizedProps {
  children: string;
}

/**
 * Article text stays in English, so the page keeps `lang="en"` and translated text is marked where
 * it appears. Screen readers then pronounce both correctly.
 */
function Localized({ children }: LocalizedProps) {
  const { locale } = useTranslation();
  return locale === 'en' ? children : <span lang={locale}>{children}</span>;
}

interface TextProps {
  id: MessageKey;
  values?: Record<string, string | number>;
}

/** Translated interface text. */
export function Text({ id, values }: TextProps) {
  return <Localized>{useTranslation().t(id, values)}</Localized>;
}

interface PatternTitleProps {
  pattern: { slug: string; name: string };
}

export function PatternTitle({ pattern }: PatternTitleProps) {
  return <Localized>{useTranslation().patternTitle(pattern.slug, pattern.name)}</Localized>;
}
