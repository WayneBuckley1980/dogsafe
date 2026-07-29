import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import da from '@/src/i18n/locales/da.json';
import de from '@/src/i18n/locales/de.json';
import en from '@/src/i18n/locales/en.json';
import es from '@/src/i18n/locales/es.json';
import fi from '@/src/i18n/locales/fi.json';
import fr from '@/src/i18n/locales/fr.json';
import it from '@/src/i18n/locales/it.json';
import pt from '@/src/i18n/locales/pt.json';
import sv from '@/src/i18n/locales/sv.json';
import { resolveLanguage, type AppLanguagePreference } from '@/src/i18n/languages';

const resources = {
  en: { translation: en },
  de: { translation: de },
  fr: { translation: fr },
  es: { translation: es },
  it: { translation: it },
  pt: { translation: pt },
  da: { translation: da },
  fi: { translation: fi },
  sv: { translation: sv },
};

let initialized = false;

export function initI18n(preference: AppLanguagePreference = 'auto'): typeof i18n {
  const language = resolveLanguage(Localization.getLocales()[0]?.languageCode, preference);

  if (!initialized) {
    i18n.use(initReactI18next).init({
      resources,
      lng: language,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
      compatibilityJSON: 'v4',
    });
    initialized = true;
  } else {
    void i18n.changeLanguage(language);
  }

  return i18n;
}

export function changeAppLanguage(preference: AppLanguagePreference): void {
  const language = resolveLanguage(Localization.getLocales()[0]?.languageCode, preference);
  void i18n.changeLanguage(language);
}

export default i18n;

initI18n('auto');
