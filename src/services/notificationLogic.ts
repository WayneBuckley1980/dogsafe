import type { AppSettings } from '@/src/types/dog';
import type { HouseholdSafetyResult, WalkWindow } from '@/src/types/safety';
import type { HourlyForecast } from '@/src/types/weather';
import { findPeakHeatHour, findUpcomingHeatWarningHour } from '@/src/services/walkWindows';
import { formatTime, parseWeatherTime } from '@/src/services/weather';
import type { DogProfile, SurfaceType } from '@/src/types/dog';
import {
  buildRichNotificationContent,
  buildVerdictNotificationContent,
  pickAlertLevel,
  type NotificationWeatherContext,
  type RichNotificationContent,
} from '@/src/services/notificationContent';
import { verdictLabel } from '@/src/services/safetyEngine';
import { tr } from '@/src/i18n/translate';

export const NOTIFICATION_IDS = {
  morningSummary: 'dogsafe-morning-summary',
  afternoonSummary: 'dogsafe-afternoon-summary',
  walkWindow: 'dogsafe-walk-window',
  heatSpike: 'dogsafe-heat-spike',
} as const;

const MIN_LEAD_MS = 5 * 60 * 1000;
const MORNING_HOUR = 7;
const AFTERNOON_HOUR = 14;

const VERDICT_RANK: Record<string, number> = {
  safe: 0,
  caution: 1,
  unsafe: 2,
};

export interface ScheduledNotificationSpec {
  identifier: string;
  content: RichNotificationContent;
  trigger:
    | { kind: 'daily'; hour: number; minute: number }
    | { kind: 'date'; date: Date };
}

export type ImmediateAlertKind = 'condition-change' | 'heat';

export interface ImmediateAlertSpec {
  kind: ImmediateAlertKind;
  content: RichNotificationContent;
}

export interface NotificationPlanInput {
  settings: AppSettings;
  safety: HouseholdSafetyResult;
  walkWindows: WalkWindow[];
  hourly: HourlyForecast;
  dogs: DogProfile[];
  surfaceTypes: SurfaceType[];
  timezone?: string;
  previousVerdict?: string | null;
  weather?: NotificationWeatherContext;
  nowMs?: number;
}

export function isMaterialVerdictChange(
  previousVerdict: string | null | undefined,
  nextVerdict: string,
): boolean {
  if (!previousVerdict || previousVerdict === nextVerdict) return false;
  const previousRank = VERDICT_RANK[previousVerdict];
  const nextRank = VERDICT_RANK[nextVerdict];
  if (previousRank === undefined || nextRank === undefined) return false;
  return nextRank > previousRank;
}

export function buildScheduledNotifications(input: NotificationPlanInput): ScheduledNotificationSpec[] {
  const notifications: ScheduledNotificationSpec[] = [];
  const now = input.nowMs ?? Date.now();
  const level = pickAlertLevel(input.safety.verdict, input.safety.worstHeatLevel);

  if (input.settings.morningSummaryEnabled && input.walkWindows.length > 0) {
    const peakHeat = findPeakHeatHour(input.hourly);
    const best = input.walkWindows[0];
    notifications.push({
      identifier: NOTIFICATION_IDS.morningSummary,
      content: buildRichNotificationContent({
        level,
        title: tr('notifications.morningSummary.title'),
        weather: input.weather,
        detailLines: [
          tr('notifications.morningSummary.verdictNow', {
            verdict: verdictLabel(input.safety.verdict),
          }),
          tr('notifications.morningSummary.bestWindow', { window: best.label }),
          peakHeat
            ? tr('notifications.morningSummary.peakHeat', {
                time: formatTime(peakHeat, input.timezone),
              })
            : '',
        ],
      }),
      trigger: { kind: 'daily', hour: MORNING_HOUR, minute: 0 },
    });
  }

  if (input.settings.walkWindowAlertsEnabled && input.walkWindows.length > 0) {
    const best = input.walkWindows.find((window) => window.verdict === 'safe') ?? input.walkWindows[0];
    notifications.push({
      identifier: NOTIFICATION_IDS.afternoonSummary,
      content: buildRichNotificationContent({
        level: pickAlertLevel(best.verdict, input.safety.worstHeatLevel),
        title: tr('notifications.afternoonCheck.title'),
        weather: input.weather,
        detailLines: [
          tr('notifications.afternoonCheck.bestWindow', { window: best.label }),
          tr('notifications.afternoonCheck.tapHourly'),
        ],
      }),
      trigger: { kind: 'daily', hour: AFTERNOON_HOUR, minute: 0 },
    });
  }

  if (input.settings.walkWindowAlertsEnabled) {
    const nextSafe = input.walkWindows.find((window) => window.verdict === 'safe');
    if (nextSafe && input.safety.verdict !== 'safe') {
      const startMs = new Date(nextSafe.startTime).getTime();
      if (startMs > now + MIN_LEAD_MS) {
        notifications.push({
          identifier: NOTIFICATION_IDS.walkWindow,
          content: buildRichNotificationContent({
            level: 'safe',
            title: tr('notifications.saferWindow.title'),
            weather: input.weather,
            detailLines: [
              tr('notifications.saferWindow.expected', { window: nextSafe.label }),
              tr('notifications.saferWindow.tapWalkTimes'),
            ],
          }),
          trigger: { kind: 'date', date: new Date(nextSafe.startTime) },
        });
      }
    }
  }

  if (input.settings.heatAlertsEnabled) {
    const heatSpike = findUpcomingHeatWarningHour(
      input.dogs,
      input.hourly,
      input.surfaceTypes,
      input.timezone,
    );
    if (heatSpike && heatSpike.hoursUntil > 1) {
      const alertTime = parseWeatherTime(heatSpike.time, input.timezone);
      const alertMs = alertTime.getTime() - 30 * 60 * 1000;
      if (alertMs > now + MIN_LEAD_MS) {
        notifications.push({
          identifier: NOTIFICATION_IDS.heatSpike,
          content: buildRichNotificationContent({
            level: 'unsafe',
            title: tr('notifications.heatRising.title'),
            weather: input.weather,
            detailLines: [
              tr('notifications.heatRising.expected', {
                time: formatTime(heatSpike.time, input.timezone),
              }),
              tr('notifications.heatRising.planEarlier'),
            ],
          }),
          trigger: { kind: 'date', date: new Date(alertMs) },
        });
      }
    }
  }

  return notifications;
}

export function pickImmediateAlert(input: NotificationPlanInput): ImmediateAlertSpec | null {
  if (
    input.settings.conditionChangeAlertsEnabled &&
    isMaterialVerdictChange(input.previousVerdict, input.safety.verdict)
  ) {
    return {
      kind: 'condition-change',
      content: buildVerdictNotificationContent({
        verdict: input.safety.verdict,
        heatLevel: input.safety.worstHeatLevel,
        weather: input.weather,
        title: tr('notifications.conditionChanged.title'),
        detailLines: [
          tr('notifications.conditionChanged.now', {
            verdict: verdictLabel(input.safety.verdict),
          }),
          tr('notifications.conditionChanged.tapWalkTimes'),
        ],
      }),
    };
  }

  if (
    input.settings.heatAlertsEnabled &&
    (input.safety.worstHeatLevel === 'warning' || input.safety.worstHeatLevel === 'danger')
  ) {
    return {
      kind: 'heat',
      content: buildVerdictNotificationContent({
        verdict: input.safety.verdict,
        heatLevel: input.safety.worstHeatLevel,
        weather: input.weather,
        title: tr('notifications.banner.unsafe'),
        detailLines: [
          tr('notifications.heatAlert.unsafeBody'),
          tr('notifications.heatAlert.tapSaferWindows'),
        ],
      }),
    };
  }

  return null;
}
