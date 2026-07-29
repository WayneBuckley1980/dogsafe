import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings } from '@/src/types/dog';
import { DEFAULT_SETTINGS } from '@/src/types/dog';
import { normalizeEnabledSurfaces } from '@/src/utils/surfaces';
import type { GeoLocation, WeatherSnapshot } from '@/src/types/weather';

const SETTINGS_KEY = '@dogsafe/settings';
const LOCATION_KEY = '@dogsafe/saved_location';
const LAST_VERDICT_KEY = '@dogsafe/last_verdict';
const LAST_HEAT_ALERT_KEY = '@dogsafe/last_heat_alert_at';
const LAST_CONDITION_ALERT_KEY = '@dogsafe/last_condition_alert_at';
const HEAT_ALERT_COOLDOWN_MS = 6 * 60 * 60 * 1000;
const CONDITION_ALERT_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const WEATHER_CACHE_KEY = '@dogsafe/weather_cache';

export const WEATHER_CACHE_MAX_AGE_MS = 30 * 60 * 1000;

export interface WeatherCacheEntry {
  snapshot: WeatherSnapshot;
  cachedAt: string;
}

function normalizeSettings(parsed: Partial<AppSettings>): AppSettings {
  const merged = { ...DEFAULT_SETTINGS, ...parsed };
  const enabledSurfaces = normalizeEnabledSurfaces(parsed);
  const { defaultSurface: _legacy, ...rest } = merged;
  const timeFormat = merged.timeFormat === '12h' ? '12h' : '24h';
  const vaccinations = Array.isArray(parsed.vaccinations) ? parsed.vaccinations : [];
  const registeredVet =
    parsed.registeredVet &&
    typeof parsed.registeredVet.name === 'string' &&
    typeof parsed.registeredVet.phone === 'string'
      ? {
          name: parsed.registeredVet.name,
          phone: parsed.registeredVet.phone,
          address: parsed.registeredVet.address ?? '',
        }
      : undefined;
  const languagePreference =
    parsed.languagePreference === 'auto' ||
    parsed.languagePreference === 'en' ||
    parsed.languagePreference === 'de' ||
    parsed.languagePreference === 'fr' ||
    parsed.languagePreference === 'es' ||
    parsed.languagePreference === 'it' ||
    parsed.languagePreference === 'pt' ||
    parsed.languagePreference === 'da' ||
    parsed.languagePreference === 'fi' ||
    parsed.languagePreference === 'sv'
      ? parsed.languagePreference
      : 'auto';
  return { ...rest, enabledSurfaces, timeFormat, vaccinations, registeredVet, languagePreference };
}

export async function getSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    return normalizeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function getSavedLocation(): Promise<GeoLocation | null> {
  const raw = await AsyncStorage.getItem(LOCATION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GeoLocation;
  } catch {
    return null;
  }
}

export async function saveLocation(location: GeoLocation): Promise<void> {
  await AsyncStorage.setItem(LOCATION_KEY, JSON.stringify(location));
}

export async function getLastVerdict(): Promise<string | null> {
  return AsyncStorage.getItem(LAST_VERDICT_KEY);
}

export async function saveLastVerdict(verdict: string): Promise<void> {
  await AsyncStorage.setItem(LAST_VERDICT_KEY, verdict);
}

export async function shouldSendHeatAlert(heatLevel: string): Promise<boolean> {
  const raw = await AsyncStorage.getItem(LAST_HEAT_ALERT_KEY);
  if (!raw) return true;
  try {
    const { level, sentAt } = JSON.parse(raw) as { level: string; sentAt: string };
    const elapsed = Date.now() - new Date(sentAt).getTime();
    if (level !== heatLevel) return true;
    return elapsed >= HEAT_ALERT_COOLDOWN_MS;
  } catch {
    return true;
  }
}

export async function markHeatAlertSent(heatLevel: string): Promise<void> {
  await AsyncStorage.setItem(
    LAST_HEAT_ALERT_KEY,
    JSON.stringify({ level: heatLevel, sentAt: new Date().toISOString() }),
  );
}

export async function shouldSendConditionAlert(verdict: string): Promise<boolean> {
  const raw = await AsyncStorage.getItem(LAST_CONDITION_ALERT_KEY);
  if (!raw) return true;
  try {
    const { verdict: lastVerdict, sentAt } = JSON.parse(raw) as {
      verdict: string;
      sentAt: string;
    };
    const elapsed = Date.now() - new Date(sentAt).getTime();
    if (lastVerdict !== verdict) return true;
    return elapsed >= CONDITION_ALERT_COOLDOWN_MS;
  } catch {
    return true;
  }
}

export async function markConditionAlertSent(verdict: string): Promise<void> {
  await AsyncStorage.setItem(
    LAST_CONDITION_ALERT_KEY,
    JSON.stringify({ verdict, sentAt: new Date().toISOString() }),
  );
}

export async function saveWeatherCache(snapshot: WeatherSnapshot): Promise<void> {
  await AsyncStorage.setItem(
    WEATHER_CACHE_KEY,
    JSON.stringify({ snapshot, cachedAt: new Date().toISOString() }),
  );
}

export async function getWeatherCache(): Promise<WeatherCacheEntry | null> {
  const raw = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WeatherCacheEntry;
    if (!parsed.snapshot || !parsed.cachedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isWeatherCacheStale(
  cachedAt: string,
  maxAgeMs: number = WEATHER_CACHE_MAX_AGE_MS,
): boolean {
  const ageMs = Date.now() - new Date(cachedAt).getTime();
  return Number.isNaN(ageMs) || ageMs > maxAgeMs;
}
