import type { DogProfile, SurfaceType } from '@/src/types/dog';
import type { HourlyForecast } from '@/src/types/weather';
import type { Verdict, WalkWindow } from '@/src/types/safety';
import { evaluateHouseholdSafetyForSurfaces } from '@/src/services/safetyEngine';
import {
  escalateVerdictForWeatherAlerts,
  getHourlyWalkWeatherAlerts,
} from '@/src/services/walkWeatherAlerts';
import { formatTime, parseWeatherTime, resolveTimezone } from '@/src/services/weather';
import { formatTemperature } from '@/src/utils/temperature';
import type { TemperatureUnit } from '@/src/types/dog';
import { tr } from '@/src/i18n/translate';

const VERDICT_SCORE: Record<Verdict, number> = {
  safe: 0,
  caution: 1,
  unsafe: 2,
};

const MAX_WINDOW_HOURS = 3;
const MIN_WINDOW_HOURS = 2;
const ALL_DAY_SAFE_MIN_HOURS = 6;
const COLD_CLIMATE_MAX_TEMP_C = 15;

let walkWindowHour12 = false;
let walkWindowTempUnit: TemperatureUnit = 'celsius';

const DAYTIME_PERIODS = [
  { nameKey: 'walkWindows.period.morning', startHour: 5, endHour: 12 },
  { nameKey: 'walkWindows.period.afternoon', startHour: 12, endHour: 17 },
  { nameKey: 'walkWindows.period.evening', startHour: 17, endHour: 22 },
] as const;

export interface HourlyVerdictSlot {
  index: number;
  time: string;
  verdict: Verdict;
  score: number;
  apparentTemp: number;
}

interface HourSlot extends HourlyVerdictSlot {}

function scoreFromVerdict(verdict: Verdict): number {
  return VERDICT_SCORE[verdict];
}

function getLocalDayKey(isoTime: string, timezone?: string): string {
  const date = parseWeatherTime(isoTime, timezone);
  const tz = resolveTimezone(timezone);
  return date.toLocaleDateString('en-GB', tz ? { timeZone: tz } : undefined);
}

function getLocalHour(isoTime: string, timezone?: string): number {
  const date = parseWeatherTime(isoTime, timezone);
  const tz = resolveTimezone(timezone);
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    hour12: false,
    ...(tz ? { timeZone: tz } : {}),
  }).formatToParts(date);
  return parseInt(parts.find((part) => part.type === 'hour')?.value ?? '0', 10);
}

function periodLabel(startTime: string, timezone?: string): string {
  const hour = getLocalHour(startTime, timezone);
  if (hour >= 5 && hour < 12) return tr('walkWindows.period.morning');
  if (hour >= 12 && hour < 17) return tr('walkWindows.period.afternoon');
  if (hour >= 17 && hour < 22) return tr('walkWindows.period.evening');
  return tr('walkWindows.period.night');
}

function hourInPeriod(hour: number, startHour: number, endHour: number): boolean {
  if (startHour < endHour) return hour >= startHour && hour < endHour;
  return hour >= startHour || hour < endHour;
}

function slotsInPeriod(slots: HourSlot[], startHour: number, endHour: number, timezone?: string): HourSlot[] {
  return slots.filter((slot) =>
    hourInPeriod(getLocalHour(slot.time, timezone), startHour, endHour),
  );
}

function isAllSafeRun(run: HourSlot[]): boolean {
  return run.length > 0 && run.every((slot) => slot.verdict === 'safe');
}

function isFullyWalkable(slots: HourSlot[]): boolean {
  return slots.length > 0 && slots.every((slot) => slot.verdict !== 'unsafe');
}

function isColdClimate(slots: HourSlot[]): boolean {
  return Math.max(...slots.map((slot) => slot.apparentTemp)) < COLD_CLIMATE_MAX_TEMP_C;
}

function groupSlotsByDay(slots: HourSlot[], timezone?: string): HourSlot[][] {
  const groups = new Map<string, HourSlot[]>();
  for (const slot of slots) {
    const key = getLocalDayKey(slot.time, timezone);
    const group = groups.get(key) ?? [];
    group.push(slot);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function buildHourSlots(
  dogs: DogProfile[],
  hourly: HourlyForecast,
  surfaceTypes: SurfaceType[],
  maxHours: number,
  timezone?: string,
  temperatureUnit: TemperatureUnit = 'celsius',
): HourSlot[] {
  const hours = Math.min(maxHours, hourly.time.length);
  const slots: HourSlot[] = [];

  for (let i = 0; i < hours; i++) {
    const conditions = {
      temperature: hourly.temperature[i],
      apparentTemperature: hourly.apparentTemperature[i],
      humidity: hourly.humidity[i],
      windSpeed: hourly.windSpeed[i],
      cloudCover: hourly.cloudCover[i],
      uvIndex: hourly.uvIndex[i],
      precipitation: hourly.precipitation[i],
      weatherCode: hourly.weatherCode[i],
      time: hourly.time[i],
    };

    const household = evaluateHouseholdSafetyForSurfaces(dogs, conditions, surfaceTypes, timezone, {
      temperatureUnit,
    });
    const weatherAlerts = getHourlyWalkWeatherAlerts(hourly, i);
    const verdict = escalateVerdictForWeatherAlerts(household.verdict, weatherAlerts);
    slots.push({
      index: i,
      time: hourly.time[i],
      verdict,
      score: scoreFromVerdict(verdict),
      apparentTemp: hourly.apparentTemperature[i],
    });
  }

  return slots;
}

function findContiguousWalkableRuns(slots: HourSlot[]): HourSlot[][] {
  const runs: HourSlot[][] = [];
  let current: HourSlot[] = [];

  for (const slot of slots) {
    if (slot.score > 1) {
      if (current.length > 0) {
        runs.push(current);
        current = [];
      }
      continue;
    }

    const previous = current[current.length - 1];
    if (previous && previous.verdict !== slot.verdict) {
      runs.push(current);
      current = [];
    }

    current.push(slot);
  }

  if (current.length > 0) {
    runs.push(current);
  }

  return runs;
}

function splitRunByTemperature(run: HourSlot[], thresholdC = 4): HourSlot[][] {
  if (run.length <= 1) return [run];

  const segments: HourSlot[][] = [];
  let current: HourSlot[] = [run[0]];

  for (let i = 1; i < run.length; i += 1) {
    if (Math.abs(run[i].apparentTemp - run[i - 1].apparentTemp) >= thresholdC) {
      segments.push(current);
      current = [];
    }
    current.push(run[i]);
  }

  segments.push(current);
  return segments;
}

function splitRunAtDayBoundary(run: HourSlot[], timezone?: string): HourSlot[][] {
  if (run.length <= 1) return [run];

  const segments: HourSlot[][] = [];
  let current: HourSlot[] = [run[0]];

  for (let i = 1; i < run.length; i++) {
    const previousDay = getLocalDayKey(run[i - 1].time, timezone);
    const thisDay = getLocalDayKey(run[i].time, timezone);
    if (previousDay !== thisDay) {
      segments.push(current);
      current = [];
    }
    current.push(run[i]);
  }

  segments.push(current);
  return segments;
}

function bestVerdictForSlots(slots: HourSlot[]): Verdict {
  if (slots.some((slot) => slot.verdict === 'unsafe')) return 'unsafe';
  if (slots.some((slot) => slot.verdict === 'caution')) return 'caution';
  return 'safe';
}

function addHours(isoTime: string, hours: number, timezone?: string): string {
  const base = parseWeatherTime(isoTime, timezone);
  if (Number.isNaN(base.getTime())) return isoTime;
  return new Date(base.getTime() + hours * 60 * 60 * 1000).toISOString();
}

function buildWindowFromSlots(
  slots: HourSlot[],
  timezone?: string,
  options?: { periodName?: string; hour12?: boolean },
): WalkWindow {
  const avgScore = slots.reduce((sum, slot) => sum + slot.score, 0) / slots.length;
  const avgTemp =
    slots.reduce((sum, slot) => sum + slot.apparentTemp, 0) / slots.length;
  const verdict = bestVerdictForSlots(slots);
  const startTime = slots[0].time;
  const endTime = addHours(slots[slots.length - 1].time, 1, timezone);
  const period = options?.periodName ?? periodLabel(startTime, timezone);
  const roundedTemp = Math.round(avgTemp);
  const tempLabel = formatTemperature(roundedTemp, walkWindowTempUnit);

  let reason: string;
  if (verdict === 'safe' && isColdClimate(slots)) {
    reason = tr('walkWindows.reason.safeCold', { period, temp: tempLabel });
  } else if (verdict === 'safe') {
    reason = tr('walkWindows.reason.safeCool', { period, temp: tempLabel });
  } else if (verdict === 'caution') {
    reason = tr('walkWindows.reason.caution', { period, temp: tempLabel });
  } else {
    reason = tr('walkWindows.reason.risky', { period, temp: tempLabel });
  }

  const periodOrder = DAYTIME_PERIODS.findIndex((p) => tr(p.nameKey) === period);
  const timePriority = periodOrder >= 0 ? periodOrder * 0.001 : 0.5;

  return {
    startTime,
    endTime,
    score: avgScore + avgTemp / 100 + timePriority,
    verdict,
    label: `${formatTime(startTime, timezone, { hour12: options?.hour12 ?? walkWindowHour12 })} – ${formatTime(endTime, timezone, { hour12: options?.hour12 ?? walkWindowHour12 })}`,
    reason,
  };
}

function pickRepresentativeSlice(slots: HourSlot[], windowSize: number): HourSlot[] {
  if (slots.length <= windowSize) return slots;
  const start = Math.floor((slots.length - windowSize) / 2);
  return slots.slice(start, start + windowSize);
}

function pickBestWalkableSlice(slots: HourSlot[], windowSize: number, preferWarmest: boolean): HourSlot[] {
  if (slots.length <= windowSize) return slots;

  let bestSlice = slots.slice(0, windowSize);
  let bestScore = -Infinity;

  for (let start = 0; start <= slots.length - windowSize; start += 1) {
    const slice = slots.slice(start, start + windowSize);
    const safeCount = slice.filter((slot) => slot.verdict === 'safe').length;
    const avgTemp =
      slice.reduce((sum, slot) => sum + slot.apparentTemp, 0) / slice.length;
    const sliceScore = safeCount * 10 + (preferWarmest ? avgTemp : -avgTemp);
    if (sliceScore > bestScore) {
      bestScore = sliceScore;
      bestSlice = slice;
    }
  }

  return bestSlice;
}

function extractPeriodWindowsFromSlots(slots: HourSlot[], timezone?: string): WalkWindow[] {
  const windowSize = Math.min(MAX_WINDOW_HOURS, slots.length);
  const preferWarmest = isColdClimate(slots);
  const windows: WalkWindow[] = [];

  for (const period of DAYTIME_PERIODS) {
    const periodSlots = slotsInPeriod(slots, period.startHour, period.endHour, timezone);
    const walkable = periodSlots.filter((slot) => slot.verdict !== 'unsafe');
    if (walkable.length < MIN_WINDOW_HOURS) continue;

    const size = Math.min(windowSize, walkable.length);
    const slice =
      walkable.length <= MAX_WINDOW_HOURS
        ? walkable
        : pickBestWalkableSlice(walkable, size, preferWarmest);
    windows.push(buildWindowFromSlots(slice, timezone, { periodName: tr(period.nameKey) }));
  }

  return windows;
}

function buildAllDaySafeBanner(slots: HourSlot[], timezone?: string): WalkWindow {
  const avgTemp = slots.reduce((sum, slot) => sum + slot.apparentTemp, 0) / slots.length;
  const startTime = slots[0].time;
  const endTime = addHours(slots[slots.length - 1].time, 1, timezone);
  const roundedTemp = Math.round(avgTemp);

  return {
    startTime,
    endTime,
    score: -1,
    verdict: 'safe',
    label: `${formatTime(startTime, timezone, { hour12: walkWindowHour12 })} – ${formatTime(endTime, timezone, { hour12: walkWindowHour12 })}`,
    reason: tr('walkWindows.reason.allDaySafe', {
      temp: formatTemperature(roundedTemp, walkWindowTempUnit),
    }),
  };
}

function extractWalkableDayWindows(slots: HourSlot[], timezone?: string): WalkWindow[] {
  const periodWindows = extractPeriodWindowsFromSlots(slots, timezone);
  if (periodWindows.length >= 2) return periodWindows.slice(0, 3);

  if (isAllSafeRun(slots) && slots.length >= 12) {
    return [buildAllDaySafeBanner(slots, timezone)];
  }

  if (isAllSafeRun(slots) && slots.length >= ALL_DAY_SAFE_MIN_HOURS) {
    const windowSize = Math.min(MAX_WINDOW_HOURS, slots.length);
    const slice = pickRepresentativeSlice(slots, windowSize);
    return [buildWindowFromSlots(slice, timezone)];
  }

  return periodWindows;
}

function extractBestWindowsFromRun(run: HourSlot[], timezone?: string): WalkWindow[] {
  if (run.length < MIN_WINDOW_HOURS) return [];

  if (isAllSafeRun(run) && run.length >= ALL_DAY_SAFE_MIN_HOURS && isColdClimate(run)) {
    return extractPeriodWindowsFromSlots(run, timezone);
  }

  const windowSize = Math.min(MAX_WINDOW_HOURS, run.length);

  if (run.length <= MAX_WINDOW_HOURS) {
    return [buildWindowFromSlots(run, timezone)];
  }

  const preferWarmest = isColdClimate(run);
  let bestSlice = run.slice(0, windowSize);
  let bestMetric = preferWarmest ? -Infinity : Infinity;

  for (let start = 0; start <= run.length - windowSize; start += 1) {
    const slice = run.slice(start, start + windowSize);
    const avgTemp =
      slice.reduce((sum, slot) => sum + slot.apparentTemp, 0) / slice.length;
    const isBetter = preferWarmest ? avgTemp > bestMetric : avgTemp < bestMetric;
    if (isBetter) {
      bestMetric = avgTemp;
      bestSlice = slice;
    }
  }

  return [buildWindowFromSlots(bestSlice, timezone)];
}

function windowInstant(isoTime: string, timezone?: string): number {
  return parseWeatherTime(isoTime, timezone).getTime();
}

function windowsOverlap(a: WalkWindow, b: WalkWindow, timezone?: string): boolean {
  const aStart = windowInstant(a.startTime, timezone);
  const aEnd = windowInstant(a.endTime, timezone);
  const bStart = windowInstant(b.startTime, timezone);
  const bEnd = windowInstant(b.endTime, timezone);
  return aStart < bEnd && bStart < aEnd;
}

function dedupeWindows(windows: WalkWindow[], timezone?: string): WalkWindow[] {
  const sorted = [...windows].sort((a, b) => a.score - b.score);
  const kept: WalkWindow[] = [];

  for (const window of sorted) {
    if (kept.some((existing) => windowsOverlap(existing, window, timezone))) {
      continue;
    }
    kept.push(window);
  }

  return kept;
}

export function findWalkWindows(
  dogs: DogProfile[],
  hourly: HourlyForecast,
  surfaceTypes: SurfaceType[],
  timezone?: string,
  maxHours = 24,
  hour12 = false,
  temperatureUnit: TemperatureUnit = 'celsius',
): WalkWindow[] {
  if (dogs.length === 0 || hourly.time.length === 0) return [];

  walkWindowHour12 = hour12;
  walkWindowTempUnit = temperatureUnit;

  const slots = buildHourSlots(dogs, hourly, surfaceTypes, maxHours, timezone, temperatureUnit);
  const candidates: WalkWindow[] = [];

  for (const daySlots of groupSlotsByDay(slots, timezone)) {
    const usePeriodBasedDay =
      isFullyWalkable(daySlots) &&
      daySlots.length >= ALL_DAY_SAFE_MIN_HOURS &&
      (isAllSafeRun(daySlots) || isColdClimate(daySlots));

    if (usePeriodBasedDay) {
      candidates.push(...extractWalkableDayWindows(daySlots, timezone));
      continue;
    }

    const runs = findContiguousWalkableRuns(daySlots);
    for (const run of runs) {
      const daySegments = splitRunAtDayBoundary(run, timezone);
      for (const daySegment of daySegments) {
        if (
          isAllSafeRun(daySegment) &&
          daySegment.length >= ALL_DAY_SAFE_MIN_HOURS &&
          isColdClimate(daySegment)
        ) {
          candidates.push(...extractPeriodWindowsFromSlots(daySegment, timezone));
          continue;
        }

        const tempSegments = splitRunByTemperature(daySegment);
        for (const segment of tempSegments) {
          candidates.push(...extractBestWindowsFromRun(segment, timezone));
        }
      }
    }
  }

  return dedupeWindows(candidates, timezone)
    .sort(
      (a, b) =>
        a.score - b.score ||
        windowInstant(a.startTime, timezone) - windowInstant(b.startTime, timezone),
    )
    .slice(0, 3);
}

export function findNextSafeWindow(
  dogs: DogProfile[],
  hourly: HourlyForecast,
  surfaceTypes: SurfaceType[],
  timezone?: string,
): WalkWindow | null {
  const windows = findWalkWindows(dogs, hourly, surfaceTypes, timezone);
  return windows.find((window) => window.verdict === 'safe') ?? windows[0] ?? null;
}

export function findPeakHeatHour(hourly: HourlyForecast, maxHours = 24): string | null {
  const hours = Math.min(maxHours, hourly.time.length);
  if (hours === 0) return null;

  let peakIndex = 0;
  for (let i = 1; i < hours; i++) {
    const heatA = hourly.apparentTemperature[i];
    const heatB = hourly.apparentTemperature[peakIndex];
    if (heatA > heatB) {
      peakIndex = i;
    }
  }
  return hourly.time[peakIndex];
}

export function getHourlyVerdictSlots(
  dogs: DogProfile[],
  hourly: HourlyForecast,
  surfaceTypes: SurfaceType[],
  timezone?: string,
  maxHours = 24,
  temperatureUnit: TemperatureUnit = 'celsius',
): HourlyVerdictSlot[] {
  return buildHourSlots(dogs, hourly, surfaceTypes, maxHours, timezone, temperatureUnit);
}

export function findUpcomingHeatWarningHour(
  dogs: DogProfile[],
  hourly: HourlyForecast,
  surfaceTypes: SurfaceType[],
  timezone?: string,
): { time: string; hoursUntil: number } | null {
  const hours = Math.min(24, hourly.time.length);
  for (let i = 1; i < hours; i++) {
    const conditions = {
      temperature: hourly.temperature[i],
      apparentTemperature: hourly.apparentTemperature[i],
      humidity: hourly.humidity[i],
      windSpeed: hourly.windSpeed[i],
      cloudCover: hourly.cloudCover[i],
      uvIndex: hourly.uvIndex[i],
      precipitation: hourly.precipitation[i],
      weatherCode: hourly.weatherCode[i],
      time: hourly.time[i],
    };
    const result = evaluateHouseholdSafetyForSurfaces(dogs, conditions, surfaceTypes, timezone);
    if (result.worstHeatLevel === 'warning' || result.worstHeatLevel === 'danger') {
      return { time: hourly.time[i], hoursUntil: i };
    }
  }
  return null;
}
