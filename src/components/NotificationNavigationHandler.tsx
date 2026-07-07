import { useEffect } from 'react';
import { useRootNavigationState } from 'expo-router';
import {
  initializeNotificationNavigation,
  setNotificationNavigationReady,
} from '@/src/services/notificationNavigation';

/** Defers notification deep links until Expo Router is mounted (fixes splash hang). */
export function NotificationNavigationHandler(): null {
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    initializeNotificationNavigation();
  }, []);

  useEffect(() => {
    const ready = Boolean(rootNavigationState?.key);
    setNotificationNavigationReady(ready);
  }, [rootNavigationState?.key]);

  return null;
}
