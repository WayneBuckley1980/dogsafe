import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import da from '@/src/i18n/locales/da.json';
import de from '@/src/i18n/locales/de.json';
import en from '@/src/i18n/locales/en.json';
import es from '@/src/i18n/locales/es.json';
import fi from '@/src/i18n/locales/fi.json';
import fr from '@/src/i18n/locales/fr.json';
import it from '@/src/i18n/locales/it.json';
import pt from '@/src/i18n/locales/pt.json';
import sv from '@/src/i18n/locales/sv.json';

export const i18nResources = {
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

/** Initializes i18next once (safe for Node tests — no Expo imports). */
export function ensureI18n(language = 'en'): typeof i18n {
  if (!initialized) {
    i18n.use(initReactI18next).init({
      resources: i18nResources,
      lng: language,
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
      compatibilityJSON: 'v4',
    });
    initialized = true;
  } else if (i18n.language !== language) {
    void i18n.changeLanguage(language);
  }
  return i18n;
}

export default i18n;

ensureI18n('en');
