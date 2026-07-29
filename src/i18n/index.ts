import * as Localization from 'expo-localization';

import i18n, { ensureI18n } from '@/src/i18n/instance';
import { resolveLanguage, type AppLanguagePreference } from '@/src/i18n/languages';

export function initI18n(preference: AppLanguagePreference = 'auto'): typeof i18n {
  const language = resolveLanguage(Localization.getLocales()[0]?.languageCode, preference);
  return ensureI18n(language);
}

export function changeAppLanguage(preference: AppLanguagePreference): void {
  const language = resolveLanguage(Localization.getLocales()[0]?.languageCode, preference);
  void i18n.changeLanguage(language);
}

export default i18n;

initI18n('auto');
