import i18n from '@/src/i18n/instance';
import type { SupportedLanguage } from '@/src/i18n/languages';

const INTL_LOCALE: Record<SupportedLanguage, string> = {
  en: 'en-GB',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-PT',
  da: 'da-DK',
  fi: 'fi-FI',
  sv: 'sv-SE',
};

export function getIntlLocale(): string {
  const lang = i18n.language?.split('-')[0] as SupportedLanguage | undefined;
  return lang && INTL_LOCALE[lang] ? INTL_LOCALE[lang] : 'en-GB';
}
