import { getDogProfiles } from '@/src/storage/dogProfiles';
import {
  getLastVerdict,
  getSavedLocation,
  getSettings,
  getWeatherCache,
  saveLastVerdict,
} from '@/src/storage/settings';
import { evaluateHouseholdSafetyForSurfaces } from '@/src/services/safetyEngine';
import { findWalkWindows } from '@/src/services/walkWindows';
import { fetchWeatherForLocation } from '@/src/services/weather';
import { scheduleSafetyNotifications } from '@/src/services/notifications';
import { syncSafetyWidget } from '@/src/services/widgetSync';

/** Evaluate safety from cached/fetched weather and send background alerts. */
export async function refreshBackgroundSafetyAlerts(): Promise<void> {
  const [settings, location, cacheEntry, dogs] = await Promise.all([
    getSettings(),
    getSavedLocation(),
    getWeatherCache(),
    getDogProfiles(),
  ]);

  if (!location) return;

  let weather = cacheEntry?.snapshot ?? null;
  if (!weather) {
    try {
      weather = await fetchWeatherForLocation(location);
    } catch {
      return;
    }
  }

  if (!settings.notificationsEnabled) {
    const safetyOnly = evaluateHouseholdSafetyForSurfaces(
      dogs,
      weather.current,
      settings.enabledSurfaces,
      weather.location.timezone,
      { useLiveHour: true },
    );
    await syncSafetyWidget({
      verdict: safetyOnly.verdict,
      temperature: weather.current.temperature,
      temperatureUnit: settings.temperatureUnit,
      locationName: location.name,
      timezone: weather.location.timezone,
      primaryDog: dogs[0] ?? null,
    });
    return;
  }

  const safety = evaluateHouseholdSafetyForSurfaces(
    dogs,
    weather.current,
    settings.enabledSurfaces,
    weather.location.timezone,
    { useLiveHour: true },
  );
  const walkWindows = findWalkWindows(
    dogs,
    weather.hourly,
    settings.enabledSurfaces,
    weather.location.timezone,
    24,
    settings.timeFormat === '12h',
    settings.temperatureUnit,
  );
  const previousVerdict = await getLastVerdict();

  await scheduleSafetyNotifications({
    settings,
    safety,
    walkWindows,
    hourly: weather.hourly,
    dogs,
    surfaceTypes: settings.enabledSurfaces,
    timezone: weather.location.timezone,
    previousVerdict,
    allowImmediate: true,
    weather: {
      temperature: weather.current.temperature,
      apparentTemperature: weather.current.apparentTemperature,
      temperatureUnit: settings.temperatureUnit,
    },
  });
  await saveLastVerdict(safety.verdict);

  await syncSafetyWidget({
    verdict: safety.verdict,
    temperature: weather.current.temperature,
    temperatureUnit: settings.temperatureUnit,
    locationName: location.name,
    timezone: weather.location.timezone,
    walkWindow: walkWindows[0] ?? null,
    primaryDog: dogs[0] ?? null,
    hour12: settings.timeFormat === '12h',
  });
}
