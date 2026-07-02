import { router, type Href } from 'expo-router';
import { isNotificationsSupported } from '@/src/services/notifications';
import {
  NOTIFICATION_DATA_URL_KEY,
  NOTIFICATION_DEEP_LINK,
} from '@/src/services/notificationContent';

function navigateFromNotificationData(data: Record<string, unknown> | undefined): void {
  const target = data?.[NOTIFICATION_DATA_URL_KEY];
  if (typeof target === 'string' && target.length > 0) {
    router.push(target as Href);
    return;
  }
  router.push(NOTIFICATION_DEEP_LINK as Href);
}

/** Open Walk Times when the user taps a DogSafe notification. */
export function initializeNotificationNavigation(): void {
  if (!isNotificationsSupported()) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications');

    Notifications.addNotificationResponseReceivedListener(
      (response: { notification: { request: { content: { data?: Record<string, unknown> } } } }) => {
        navigateFromNotificationData(response.notification.request.content.data);
      },
    );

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
