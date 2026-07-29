import type { TemperatureUnit } from '@/src/types/dog';
import type { HeatLevel, Verdict } from '@/src/types/safety';
import { formatTemperature } from '@/src/utils/temperature';
import { verdictColor, verdictLabel } from '@/src/services/safetyEngine';
import { tr } from '@/src/i18n/translate';

/** Expo Router path — opens the Walk Times tab when a notification is tapped. */
export const NOTIFICATION_DEEP_LINK = '/(tabs)/windows';

export const NOTIFICATION_DATA_URL_KEY = 'url';

export type NotificationAlertLevel = 'safe' | 'caution' | 'unsafe';

export const ANDROID_CHANNEL = {
  safe: 'dogsafe-safe',
  caution: 'dogsafe-caution',
  unsafe: 'dogsafe-unsafe',
} as const;

export function alertLevelFromVerdict(verdict: Verdict): NotificationAlertLevel {
  if (verdict === 'safe') return 'safe';
  if (verdict === 'caution') return 'caution';
  return 'unsafe';
}

export function alertLevelFromHeat(heatLevel: HeatLevel): NotificationAlertLevel {
  if (heatLevel === 'danger') return 'unsafe';
  if (heatLevel === 'warning' || heatLevel === 'watch') return 'caution';
  return 'safe';
}

export function pickAlertLevel(verdict: Verdict, heatLevel: HeatLevel): NotificationAlertLevel {
  const verdictLevel = alertLevelFromVerdict(verdict);
  const heatLevelAlert = alertLevelFromHeat(heatLevel);
  if (verdictLevel === 'unsafe' || heatLevelAlert === 'unsafe') return 'unsafe';
  if (verdictLevel === 'caution' || heatLevelAlert === 'caution') return 'caution';
  return 'safe';
}

export function channelIdForLevel(level: NotificationAlertLevel): string {
  return ANDROID_CHANNEL[level];
}

export function colorForLevel(level: NotificationAlertLevel): string {
  return verdictColor(level);
}

export function bannerTitleForLevel(level: NotificationAlertLevel): string {
  switch (level) {
    case 'safe':
      return tr('notifications.banner.safe');
    case 'caution':
      return tr('notifications.banner.caution');
    default:
      return tr('notifications.banner.unsafe');
  }
}

export interface NotificationWeatherContext {
  temperature: number;
  apparentTemperature: number;
  temperatureUnit: TemperatureUnit;
}

export interface RichNotificationContent {
  level: NotificationAlertLevel;
  channelId: string;
  color: string;
  title: string;
  subtitle: string;
  body: string;
  data: Record<string, unknown>;
}

export function buildRichNotificationContent(input: {
  level: NotificationAlertLevel;
  title?: string;
  detailLines: string[];
  weather?: NotificationWeatherContext;
}): RichNotificationContent {
  const level = input.level;
  const weather = input.weather;
  const tempLine = weather
    ? tr('notifications.weatherLine', {
        temp: formatTemperature(weather.temperature, weather.temperatureUnit),
        feelsLike: formatTemperature(weather.apparentTemperature, weather.temperatureUnit),
      })
    : null;

  const bodyParts = [tempLine, ...input.detailLines].filter(Boolean) as string[];

  return {
    level,
    channelId: channelIdForLevel(level),
    color: colorForLevel(level),
    title: input.title ?? bannerTitleForLevel(level),
    subtitle: weather ? formatTemperature(weather.temperature, weather.temperatureUnit) : tr('home.title'),
    body: bodyParts.join('\n'),
    data: {
      [NOTIFICATION_DATA_URL_KEY]: NOTIFICATION_DEEP_LINK,
      alertLevel: level,
    },
  };
}

export function buildVerdictNotificationContent(input: {
  verdict: Verdict;
  heatLevel: HeatLevel;
  detailLines?: string[];
  weather?: NotificationWeatherContext;
  title?: string;
}): RichNotificationContent {
  const level = pickAlertLevel(input.verdict, input.heatLevel);
  return buildRichNotificationContent({
    level,
    title: input.title ?? bannerTitleForLevel(level),
    detailLines: input.detailLines ?? [verdictLabel(input.verdict)],
    weather: input.weather,
  });
}
