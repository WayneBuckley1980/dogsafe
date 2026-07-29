export const SUPPORTED_LANGUAGES = ['en', 'de', 'fr', 'es', 'it', 'pt', 'da', 'fi', 'sv'] as const;

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export type AppLanguagePreference = SupportedLanguage | 'auto';

export function resolveLanguage(
  deviceLocale: string | null | undefined,
  userPreference: AppLanguagePreference = 'auto',
): SupportedLanguage {
  if (userPreference !== 'auto') return userPreference;

  const normalized = deviceLocale?.trim().toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LANGUAGES.includes(normalized as SupportedLanguage)
    ? (normalized as SupportedLanguage)
    : 'en';
}
