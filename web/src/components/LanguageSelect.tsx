import { LOCALES, type Locale } from '../i18n/messages';
import { setLocale, useTranslation } from '../i18n/useTranslation';

export function LanguageSelect() {
  const { locale, t } = useTranslation();

  return (
    <select
      className="language-select"
      aria-label={t('nav.language')}
      value={locale}
      onChange={(event) => setLocale(event.target.value as Locale)}
    >
      {LOCALES.map(({ id, name }) => (
        <option key={id} value={id} lang={id}>
          {name}
        </option>
      ))}
    </select>
  );
}
