import type { SurfaceType, TemperatureUnit } from '@/src/types/dog';
import type { PavementEstimate } from '@/src/types/safety';
import { getCurrentHourInTimezone, getHourOfDay } from '@/src/services/weather';
import { formatTemperature } from '@/src/utils/temperature';
import { tr } from '@/src/i18n/translate';

export interface PavementInput {
  airTemp: number;
  uvIndex: number;
  cloudCover: number;
  windSpeed: number;
  hourOfDay: number;
  surfaceType: SurfaceType;
}

function solarFactor(hourOfDay: number, uvIndex: number, cloudCover: number): number {
  const isDaylight = hourOfDay >= 6 && hourOfDay <= 20;
  if (!isDaylight) return 0;

  const middayBoost = 1 - Math.abs(hourOfDay - 14) / 8;
  const uvFactor = Math.min(uvIndex / 8, 1.5);
  const cloudReduction = 1 - cloudCover / 200;
  return Math.max(0, middayBoost * uvFactor * cloudReduction);
}

function windCooling(windSpeed: number): number {
  return Math.min(windSpeed * 0.3, 4);
}

export function estimatePavementTemperature(input: PavementInput): PavementEstimate {
  const solar = solarFactor(input.hourOfDay, input.uvIndex, input.cloudCover);
  const wind = windCooling(input.windSpeed);

  const asphaltOffset = 15 + solar * 12 - wind;
  const concreteOffset = 12 + solar * 10 - wind;
  const grassOffset = 2 + solar * 3 - wind * 0.5;

  const sunnySurface =
    input.surfaceType === 'grass'
      ? input.airTemp + Math.max(grassOffset, 0)
      : input.surfaceType === 'concrete'
        ? input.airTemp + Math.max(concreteOffset, 0)
        : input.airTemp + Math.max(asphaltOffset, 0);

  const shadeSurface = input.airTemp + Math.max(2 - wind * 0.2, 0);
  const grassSurface = input.airTemp + Math.max(grassOffset * 0.5, 0);

  return {
    sunnySurface: round(sunnySurface),
    shadeSurface: round(shadeSurface),
    grassSurface: round(grassSurface),
  };
}

export function getSurfaceTempForType(estimate: PavementEstimate, surfaceType: SurfaceType): number {
  switch (surfaceType) {
    case 'grass':
      return estimate.grassSurface;
    case 'concrete':
      return (estimate.sunnySurface + estimate.shadeSurface) / 2 + 2;
    default:
      return estimate.sunnySurface;
  }
}

export function pavementRiskLevel(
  surfaceTemp: number,
  adjustment: number,
): 'safe' | 'caution' | 'unsafe' {
  const unsafeThreshold = 48 - adjustment;
  const cautionThreshold = 30 - adjustment;

  if (surfaceTemp >= unsafeThreshold) return 'unsafe';
  if (surfaceTemp >= cautionThreshold) return 'caution';
  return 'safe';
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

export interface ConditionSnapshot {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  uvIndex: number;
  precipitation: number;
  weatherCode: number;
  time: string;
}

export interface BuildPavementInputOptions {
  /** Use the current wall-clock hour in the location timezone (for live conditions). */
  useLiveHour?: boolean;
}

export function buildPavementInput(
  current: ConditionSnapshot,
  surfaceType: SurfaceType,
  timezone?: string,
  options?: BuildPavementInputOptions,
): PavementInput {
  const hourOfDay = options?.useLiveHour
    ? getCurrentHourInTimezone(timezone)
    : getHourOfDay(current.time, timezone);

  return {
    airTemp: current.temperature,
    uvIndex: current.uvIndex,
    cloudCover: current.cloudCover,
    windSpeed: current.windSpeed,
    hourOfDay,
    surfaceType,
  };
}

export interface SunPavementWarning {
  message: string;
  surfaceType: SurfaceType;
  airTemp: number;
  surfaceTemp: number;
  severity: 'caution' | 'unsafe';
}

export function assessSunPavementWarning(
  conditions: ConditionSnapshot,
  surfaceType: SurfaceType,
  pavementAdjustment: number,
  timezone?: string,
  options?: { useLiveHour?: boolean; temperatureUnit?: TemperatureUnit },
): SunPavementWarning | null {
  const input = buildPavementInput(conditions, surfaceType, timezone, options);
  const isDaylight = input.hourOfDay >= 6 && input.hourOfDay <= 20;
  if (!isDaylight || conditions.uvIndex < 3) return null;

  const pavement = estimatePavementTemperature(input);
  const surfaceTemp = getSurfaceTempForType(pavement, surfaceType);
  const risk = pavementRiskLevel(surfaceTemp, pavementAdjustment);
  if (risk === 'safe') return null;

  const heatTemp = Math.max(conditions.temperature, conditions.apparentTemperature);
  if (heatTemp >= 28) return null;

  const severityLabel =
    risk === 'unsafe' ? tr('pavement.severity.dangerouslyHot') : tr('pavement.severity.tooHot');
  const unit = options?.temperatureUnit ?? 'celsius';
  const fmt = (value: number) => formatTemperature(value, unit);
  return {
    message: tr('pavement.sunWarning', {
      airTemp: fmt(conditions.temperature),
      surface: tr(`surfaces.${surfaceType}`),
      severity: severityLabel,
      surfaceTemp: fmt(surfaceTemp),
    }),
    surfaceType,
    airTemp: conditions.temperature,
    surfaceTemp,
    severity: risk,
  };
}
