import { AppState, Platform } from 'react-native';
import type { AppSettings } from '@/src/types/dog';
import type { HouseholdSafetyResult, WalkWindow } from '@/src/types/safety';
import {
  buildScheduledNotifications,
  NOTIFICATION_IDS,
  pickImmediateAlert,
  type NotificationPlanInput,
  type ScheduledNotificationSpec,
} from '@/src/services/notificationLogic';
import {
  ANDROID_CHANNEL,
  type RichNotificationContent,
} from '@/src/services/notificationContent';
import {
  markConditionAlertSent,
  markHeatAlertSent,
  shouldSendConditionAlert,
  shouldSendHeatAlert,
} from '@/src/storage/settings';
import type { HourlyForecast } from '@/src/types/weather';
import type { DogProfile, SurfaceType } from '@/src/types/dog';
import { supportsLocalNotifications } from '@/src/utils/runtime';

/** Scheduled local notifications — native iOS/Android only (not web/desktop browser). */
export function isNotificationsSupported(): boolean {
  return supportsLocalNotifications();
}

let notificationHandlerConfigured = false;
let androidChannelsConfigured = false;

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

async function configureAndroidChannels(
  Notifications: typeof import('expo-notifications'),
): Promise<void> {
  if (Platform.OS !== 'android' || androidChannelsConfigured) return;

  const channelDefaults = {
    sound: 'default',
    enableVibrate: true,
    vibrationPattern: [0, 250, 120, 250],
    enableLights: true,
    showBadge: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility?.PUBLIC ?? 1,
  };

  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL.safe, {
    name: 'Safe to walk',
    description: 'Green alerts when conditions look good for a walk',
    importance: Notifications.AndroidImportance.MAX,
    lightColor: '#2E7D32',
    ...channelDefaults,
  });

  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL.caution, {
    name: 'Use caution',
    description: 'Amber alerts when you should shorten or time walks carefully',
    importance: Notifications.AndroidImportance.MAX,
    lightColor: '#F9A825',
    ...channelDefaults,
  });

  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL.unsafe, {
    name: 'Do not walk',
    description: 'Red heat warnings when walks are not recommended',
    importance: Notifications.AndroidImportance.MAX,
    lightColor: '#C62828',
    ...channelDefaults,
  });

  androidChannelsConfigured = true;
}

function buildExpoContent(
  Notifications: typeof import('expo-notifications'),
  content: RichNotificationContent,
): import('expo-notifications').NotificationContentInput {
  return {
    title: content.title,
    subtitle: content.subtitle,
    body: content.body,
    data: content.data,
    sound: true,
    color: content.color,
    priority: Notifications.AndroidNotificationPriority?.MAX ?? 'max',
    ...(Platform.OS === 'android'
      ? {
          vibrate: [0, 250, 120, 250],
        }
      : {}),
  };
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;

  ensureNotificationHandler();
  await configureAndroidChannels(Notifications);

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

interface ScheduleInput extends NotificationPlanInput {
  settings: AppSettings;
  safety: HouseholdSafetyResult;
  walkWindows: WalkWindow[];
  hourly: HourlyForecast;
  dogs: DogProfile[];
  surfaceTypes: SurfaceType[];
  timezone?: string;
  previousVerdict?: string | null;
  allowImmediate?: boolean;
}

function toExpoTrigger(
  Notifications: typeof import('expo-notifications'),
  spec: ScheduledNotificationSpec,
): import('expo-notifications').NotificationTriggerInput {
  const channelId = Platform.OS === 'android' ? spec.content.channelId : undefined;

  if (spec.trigger.kind === 'daily') {
    return {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: spec.trigger.hour,
      minute: spec.trigger.minute,
      ...(channelId ? { channelId } : {}),
    };
  }

  return {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: spec.trigger.date,
    ...(channelId ? { channelId } : {}),
  };
}

async function scheduleFutureNotifications(
  Notifications: typeof import('expo-notifications'),
  specs: ScheduledNotificationSpec[],
): Promise<void> {
  const knownIds = Object.values(NOTIFICATION_IDS);
  await Promise.all(
    knownIds.map(async (identifier) => {
      try {
        await Notifications.cancelScheduledNotificationAsync(identifier);
      } catch {
        // Ignore missing scheduled notifications.
      }
    }),
  );

  for (const spec of specs) {
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: spec.identifier,
        content: buildExpoContent(Notifications, spec.content),
        trigger: toExpoTrigger(Notifications, spec),
      });
    } catch {
      break;
    }
  }
}

async function maybeSendImmediateAlert(
  Notifications: typeof import('expo-notifications'),
  input: ScheduleInput,
): Promise<void> {
  if (input.allowImmediate === false) return;
  if (AppState.currentState === 'active') return;

  const alert = pickImmediateAlert(input);
  if (!alert) return;

  if (alert.kind === 'condition-change') {
    const canAlert = await shouldSendConditionAlert(input.safety.verdict);
    if (!canAlert) return;
  } else {
    const canAlert = await shouldSendHeatAlert(input.safety.worstHeatLevel);
    if (!canAlert) return;
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: buildExpoContent(Notifications, alert.content),
      trigger:
        Platform.OS === 'android'
          ? { channelId: alert.content.channelId }
          : null,
    });
  } catch {
    return;
  }

  if (alert.kind === 'condition-change') {
    await markConditionAlertSent(input.safety.verdict);
  } else {
    await markHeatAlertSent(input.safety.worstHeatLevel);
  }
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

  const scheduled = buildScheduledNotifications(input);
  await scheduleFutureNotifications(Notifications, scheduled);
  await maybeSendImmediateAlert(Notifications, input);
}
