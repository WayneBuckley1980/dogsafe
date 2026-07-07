import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StreakState } from '@/src/types/walkLog';

const STREAK_KEY = '@dogsafe/streak';

const EMPTY_STREAK: StreakState = {
  totalStreak: 0,
  lastOpenDate: null,
  openDates: [],
};

export function getLocalDateKey(date = new Date(), timezone?: string): string {
  return date.toLocaleDateString('en-CA', timezone ? { timeZone: timezone } : undefined);
}

function previousDateKey(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() - 1);
  return date.toLocaleDateString('en-CA');
}

export async function getStreakState(): Promise<StreakState> {
  const raw = await AsyncStorage.getItem(STREAK_KEY);
  if (!raw) return { ...EMPTY_STREAK };
  try {
    return { ...EMPTY_STREAK, ...(JSON.parse(raw) as StreakState) };
  } catch {
    return { ...EMPTY_STREAK };
  }
}

export async function saveStreakState(state: StreakState): Promise<void> {
  await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(state));
}

/** Record today's open. Returns whether this is the first open today and updated streak. */
export async function recordDailyOpen(timezone?: string): Promise<{
  isFirstOpenToday: boolean;
  streak: StreakState;
}> {
  const today = getLocalDateKey(new Date(), timezone);
  const current = await getStreakState();

  if (current.lastOpenDate === today) {
    return { isFirstOpenToday: false, streak: current };
  }

  const yesterday = previousDateKey(today);
  const totalStreak =
    current.lastOpenDate === yesterday ? Math.max(1, current.totalStreak + 1) : 1;

  const openDates = [...new Set([today, ...current.openDates])]
    .sort((a, b) => b.localeCompare(a))
    .slice(0, 14);

  const streak: StreakState = {
    totalStreak,
    lastOpenDate: today,
    openDates,
  };

  await saveStreakState(streak);
  return { isFirstOpenToday: true, streak };
}

export function getWeekDayLabels(): string[] {
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
}

/** Last 7 calendar days ending today, with open status for streak UI. */
export function buildWeekStreakDisplay(
  openDates: string[],
  timezone?: string,
): Array<{ label: string; dateKey: string; opened: boolean }> {
  const labels = getWeekDayLabels();
  const today = new Date();
  const days: Array<{ label: string; dateKey: string; opened: boolean }> = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const dateKey = getLocalDateKey(date, timezone);
    const weekday = date.toLocaleDateString('en-GB', {
      weekday: 'short',
      ...(timezone ? { timeZone: timezone } : {}),
    });
    const label = weekday.slice(0, 3);
    days.push({
      label: labels.includes(label) ? label : weekday.slice(0, 3),
      dateKey,
      opened: openDates.includes(dateKey),
    });
  }

  return days;
}
