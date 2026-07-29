import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

const OPEN_COUNT_KEY = '@dogsafe/review_open_count';
const PROMPTED_KEY = '@dogsafe/review_prompted_v1';
const MIN_OPENS = 5;

export async function trackAppOpen(): Promise<number> {
  const raw = await AsyncStorage.getItem(OPEN_COUNT_KEY);
  const count = raw ? Number.parseInt(raw, 10) + 1 : 1;
  await AsyncStorage.setItem(OPEN_COUNT_KEY, String(count));
  return count;
}

export async function maybeRequestAppReview(
  milestone: 'walk_logged' | 'streak_3',
): Promise<void> {
  if (Platform.OS !== 'ios') return;

  const [openCountRaw, prompted] = await Promise.all([
    AsyncStorage.getItem(OPEN_COUNT_KEY),
    AsyncStorage.getItem(PROMPTED_KEY),
  ]);

  if (prompted === 'true') return;

  const openCount = openCountRaw ? Number.parseInt(openCountRaw, 10) : 0;
  if (openCount < MIN_OPENS) return;

  const available = await StoreReview.isAvailableAsync();
  if (!available) return;

  await StoreReview.requestReview();
  await AsyncStorage.setItem(PROMPTED_KEY, 'true');
}
