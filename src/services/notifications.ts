import { Platform } from 'react-native';
import type { AppSettings } from '@/src/types/dog';
import type { HouseholdSafetyResult, WalkWindow } from '@/src/types/safety';
import { formatTime } from '@/src/services/weather';
import { findPeakHeatHour, findUpcomingHeatWarningHour } from '@/src/services/walkWindows';
import { parseWeatherTime } from '@/src/services/weather';
import { markHeatAlertSent, shouldSendHeatAlert } from '@/src/storage/settings';
import type { HourlyForecast } from '@/src/types/weather';
import type { DogProfile, SurfaceType } from '@/src/types/dog';
import { supportsLocalNotifications } from '@/src/utils/runtime';

/** Scheduled local notifications — native iOS/Android only (not web/desktop browser). */
export function isNotificationsSupported(): boolean {
  return supportsLocalNotifications();
}

let notificationHandlerConfigured = false;

function ensureNotificationHandler(): void {
  if (!isNotificationsSupported() || notificationHandlerConfigured) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    notificationHandlerConfigured = true;
  } catch {
    // expo-notifications unavailable in this runtime
  }
}

function getNotificationsModule(): typeof import('expo-notifications') | null {
  if (!isNotificationsSupported()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('expo-notifications');
  } catch {
    return null;
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;

  ensureNotificationHandler();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'DogSafe Alerts',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function cancelAllNotifications(): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // API not available in this Expo Go version
  }
}

interface ScheduleInput {
  settings: AppSettings;
  safety: HouseholdSafetyResult;
  walkWindows: WalkWindow[];
  hourly: HourlyForecast;
  dogs: DogProfile[];
  surfaceType: SurfaceType;
  timezone?: string;
  previousVerdict?: string | null;
}

export async function scheduleSafetyNotifications(input: ScheduleInput): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  ensureNotificationHandler();

  if (!input.settings.notificationsEnabled) {
    await cancelAllNotifications();
    return;
  }

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  await cancelAllNotifications();
  const notifications: import('expo-notifications').NotificationRequestInput[] = [];
  const now = Date.now();
  const minLeadMs = 5 * 60 * 1000;

  if (input.settings.walkWindowAlertsEnabled) {
    const nextSafe = input.walkWindows.find((window) => window.verdict === 'safe');
    if (nextSafe && input.safety.verdict !== 'safe') {
      const startMs = new Date(nextSafe.startTime).getTime();
      if (startMs > now + minLeadMs) {
        notifications.push({
          content: {
            title: 'Safer walk window coming up',
            body: `Good conditions expected ${nextSafe.label}.`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(nextSafe.startTime),
          },
        });
      }
    }
  }

  if (input.settings.heatAlertsEnabled) {
    const heatSpike = findUpcomingHeatWarningHour(
      input.dogs,
      input.hourly,
      input.surfaceType,
      input.timezone,
    );
    if (heatSpike && heatSpike.hoursUntil > 1) {
      const alertTime = parseWeatherTime(heatSpike.time, input.timezone);
      const alertMs = alertTime.getTime() - 30 * 60 * 1000;
      if (alertMs > now + minLeadMs) {
        notifications.push({
          content: {
            title: 'Heat rising soon',
            body: `High heat expected around ${formatTime(heatSpike.time, input.timezone)}. Walk earlier if you can.`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(alertMs),
          },
        });
      }
    }

    if (input.safety.worstHeatLevel === 'warning' || input.safety.worstHeatLevel === 'danger') {
      const canAlert = await shouldSendHeatAlert(input.safety.worstHeatLevel);
      if (canAlert) {
        notifications.push({
          content: {
            title: 'High temperature alert',
            body: 'Current conditions may be unsafe for your dogs. Limit outdoor activity.',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 60,
          },
        });
        await markHeatAlertSent(input.safety.worstHeatLevel);
      }
    }
  }

  if (
    input.settings.conditionChangeAlertsEnabled &&
    input.previousVerdict === 'safe' &&
    input.safety.verdict !== 'safe'
  ) {
    notifications.push({
      content: {
        title: 'Walk conditions changed',
        body: `Verdict is now ${input.safety.verdict}. Check DogSafe before heading out.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 30,
      },
    });
  }

  if (input.settings.morningSummaryEnabled && input.walkWindows.length > 0) {
    const peakHeat = findPeakHeatHour(input.hourly);
    const best = input.walkWindows[0];
    notifications.push({
      content: {
        title: 'DogSafe daily summary',
        body: `Best window: ${best.label}.${peakHeat ? ` Peak heat around ${formatTime(peakHeat, input.timezone)}.` : ''}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 7,
        minute: 0,
      },
    });
  }

  for (const notification of notifications) {
    try {
      await Notifications.scheduleNotificationAsync(notification);
    } catch {
      break;
    }
  }
}
