import { Platform } from 'react-native';
import { fetchWeatherForLocation } from '@/src/services/weather';
import { refreshBackgroundSafetyAlerts } from '@/src/services/backgroundNotifications';
import { getSavedLocation, saveWeatherCache } from '@/src/storage/settings';
import { supportsBackgroundFetch } from '@/src/utils/runtime';

export const BACKGROUND_WEATHER_TASK = 'DOGSafe-WEATHER-REFRESH';

let initialized = false;

/** Register background task only on native — skipped on web and when unsupported. */
export function initializeBackgroundTasks(): void {
  if (initialized || !supportsBackgroundFetch()) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TaskManager = require('expo-task-manager');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BackgroundFetch = require('expo-background-fetch');

    if (!TaskManager.isTaskDefined(BACKGROUND_WEATHER_TASK)) {
      TaskManager.defineTask(BACKGROUND_WEATHER_TASK, async () => {
        try {
          const location = await getSavedLocation();
          if (!location) {
            return BackgroundFetch.BackgroundFetchResult.NoData;
          }

          const snapshot = await fetchWeatherForLocation(location);
          await saveWeatherCache(snapshot);
          await refreshBackgroundSafetyAlerts();
          return BackgroundFetch.BackgroundFetchResult.NewData;
        } catch {
          return BackgroundFetch.BackgroundFetchResult.Failed;
        }
      });
    }

    initialized = true;
  } catch {
    // Background tasks unavailable in this runtime (e.g. some Expo Go versions)
  }
}

export async function registerBackgroundWeatherFetch(): Promise<void> {
  if (!supportsBackgroundFetch()) return;

  initializeBackgroundTasks();

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const BackgroundFetch = require('expo-background-fetch');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const TaskManager = require('expo-task-manager');

    const status = await BackgroundFetch.getStatusAsync();
    if (
      status === BackgroundFetch.BackgroundFetchStatus.Restricted ||
      status === BackgroundFetch.BackgroundFetchStatus.Denied
    ) {
      return;
    }

    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_WEATHER_TASK);
    if (isRegistered) return;

    await BackgroundFetch.registerTaskAsync(BACKGROUND_WEATHER_TASK, {
      minimumInterval: 60 * 60,
      stopOnTerminate: false,
      startOnBoot: Platform.OS === 'android',
    });
  } catch {
    // Gracefully skip when Expo Go or OS denies background fetch
  }
}
