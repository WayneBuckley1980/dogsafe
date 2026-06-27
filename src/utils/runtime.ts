import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

function resolveSdkVersion(): string {
  const version = Constants.expoConfig?.sdkVersion;
  if (typeof version === 'string') return version;
  return '56.0.0';
}

/** SDK version this project targets (keep in sync with package.json expo version). */
export const PROJECT_SDK_VERSION = resolveSdkVersion();

export type AppRuntime = 'expo-go' | 'dev-client' | 'standalone' | 'web' | 'unknown';

export function getAppRuntime(): AppRuntime {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.dogsafeDesktop?.isElectron) {
      return 'standalone';
    }
    return 'web';
  }

  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return 'expo-go';
  }

  if (Constants.executionEnvironment === ExecutionEnvironment.Bare) {
    return 'standalone';
  }

  if (Constants.executionEnvironment === ExecutionEnvironment.Standalone) {
    return 'standalone';
  }

  if (Constants.appOwnership === 'expo' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
    return 'dev-client';
  }

  if (Constants.appOwnership === 'expo') {
    return 'expo-go';
  }

  return 'unknown';
}

export function isExpoGo(): boolean {
  return getAppRuntime() === 'expo-go';
}

export function isNativeMobile(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

/** Features that require a dev build or store build, not available in all Expo Go versions. */
export function supportsBackgroundFetch(): boolean {
  return isNativeMobile();
}

export function supportsLocalNotifications(): boolean {
  return isNativeMobile();
}

export function getExpoGoRequirementMessage(): string | null {
  if (Platform.OS === 'web') return null;

  const runtime = getAppRuntime();
  if (runtime === 'expo-go') {
    return `Requires Expo Go for SDK ${PROJECT_SDK_VERSION.split('.')[0]}. Update Expo Go from the App Store or Play Store if the app fails to load.`;
  }

  return null;
}
