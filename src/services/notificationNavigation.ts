import { router, type Href } from 'expo-router';
import { isNotificationsSupported } from '@/src/services/notifications';
import {
  NOTIFICATION_DATA_URL_KEY,
  NOTIFICATION_DEEP_LINK,
} from '@/src/services/notificationContent';

let navigationReady = false;
let pendingTarget: string | null = null;
let coldStartHandled = false;
let listenerAttached = false;

function resolveTarget(data: Record<string, unknown> | undefined): string {
  const target = data?.[NOTIFICATION_DATA_URL_KEY];
  if (typeof target === 'string' && target.length > 0) return target;
  return NOTIFICATION_DEEP_LINK;
}

function flushPendingNavigation(): void {
  if (!navigationReady || !pendingTarget) return;
  const target = pendingTarget;
  pendingTarget = null;
  requestAnimationFrame(() => {
    router.push(target as Href);
  });
}

function navigateFromNotificationData(data: Record<string, unknown> | undefined): void {
  const target = resolveTarget(data);
  if (!navigationReady) {
    pendingTarget = target;
    return;
  }
  requestAnimationFrame(() => {
    router.push(target as Href);
  });
}

/** Call once the Expo Router navigation tree is mounted (after fonts + splash). */
export function setNotificationNavigationReady(ready: boolean): void {
  navigationReady = ready;
  if (ready) flushPendingNavigation();
}

/** Open Walk Times when the user taps a DogSafe notification. */
export function initializeNotificationNavigation(): void {
  if (!isNotificationsSupported() || listenerAttached) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications');

    Notifications.addNotificationResponseReceivedListener(
      (response: { notification: { request: { content: { data?: Record<string, unknown> } } } }) => {
        navigateFromNotificationData(response.notification.request.content.data);
      },
    );

    listenerAttached = true;

    if (coldStartHandled) return;
    coldStartHandled = true;

    void Notifications.getLastNotificationResponseAsync().then(
      (response: { notification: { request: { content: { data?: Record<string, unknown> } } } } | null) => {
        if (!response) return;
        navigateFromNotificationData(response.notification.request.content.data);
      },
    );
  } catch {
    // expo-notifications unavailable in this runtime
  }
}
