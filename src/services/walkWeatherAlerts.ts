import type { CurrentWeather, HourlyForecast } from '@/src/types/weather';
import type { Verdict } from '@/src/types/safety';
import { weatherCodeLabel } from '@/src/utils/weatherCodes';
import { tr } from '@/src/i18n/translate';

export type WalkWeatherAlertType = 'heavy_rain' | 'storm' | 'high_wind' | 'snow';

export interface WalkWeatherAlert {
  type: WalkWeatherAlertType;
  severity: 'caution' | 'unsafe';
  message: string;
  tip: string;
}

const HIGH_WIND_KMH = 40;
const HEAVY_RAIN_MM = 2.5;
const STORM_CODES = new Set([95, 96, 99]);

function isStormCode(code: number): boolean {
  return STORM_CODES.has(code) || code >= 95;
}

function isHeavyRain(code: number, precipitation: number): boolean {
  if (precipitation >= HEAVY_RAIN_MM) return true;
  if (code >= 61 && code <= 67) return precipitation >= 1;
  if (code >= 80 && code <= 82) return true;
  return false;
}

function isSnow(code: number, precipitation: number): boolean {
  return (code >= 71 && code <= 77) || (code >= 85 && code <= 86) || precipitation >= 1 && code >= 71;
}

export function evaluateWalkWeatherAlerts(input: {
  weatherCode: number;
  precipitation: number;
  windSpeed: number;
}): WalkWeatherAlert[] {
  const alerts: WalkWeatherAlert[] = [];
  const { weatherCode, precipitation, windSpeed } = input;

  if (isStormCode(weatherCode)) {
    alerts.push({
      type: 'storm',
      severity: 'unsafe',
      message: tr('walkWeather.storm.message'),
      tip: tr('walkWeather.storm.tip'),
    });
  } else if (isHeavyRain(weatherCode, precipitation)) {
    alerts.push({
      type: 'heavy_rain',
      severity: 'caution',
      message: tr('walkWeather.heavyRain.message'),
      tip: tr('walkWeather.heavyRain.tip'),
    });
  }

  if (windSpeed >= HIGH_WIND_KMH) {
    alerts.push({
      type: 'high_wind',
      severity: windSpeed >= 55 ? 'unsafe' : 'caution',
      message: tr('walkWeather.highWind.message', { speed: Math.round(windSpeed) }),
      tip: tr('walkWeather.highWind.tip'),
    });
  }

  if (isSnow(weatherCode, precipitation) && !alerts.some((a) => a.type === 'storm')) {
    alerts.push({
      type: 'snow',
      severity: 'caution',
      message: tr('walkWeather.snow.message', { condition: weatherCodeLabel(weatherCode) }),
      tip: tr('walkWeather.snow.tip'),
    });
  }

  return alerts;
}

export function worstAlertSeverity(alerts: WalkWeatherAlert[]): 'caution' | 'unsafe' | null {
  if (alerts.some((a) => a.severity === 'unsafe')) return 'unsafe';
  if (alerts.length > 0) return 'caution';
  return null;
}

export function escalateVerdictForWeatherAlerts(verdict: Verdict, alerts: WalkWeatherAlert[]): Verdict {
  if (alerts.some((a) => a.severity === 'unsafe')) return 'unsafe';
  if (alerts.length > 0 && verdict === 'safe') return 'caution';
  return verdict;
}

export function getCurrentWalkWeatherAlerts(current: CurrentWeather): WalkWeatherAlert[] {
  return evaluateWalkWeatherAlerts({
    weatherCode: current.weatherCode,
    precipitation: current.precipitation,
    windSpeed: current.windSpeed,
  });
}

export function getHourlyWalkWeatherAlerts(hourly: HourlyForecast, index: number): WalkWeatherAlert[] {
  return evaluateWalkWeatherAlerts({
    weatherCode: hourly.weatherCode[index] ?? 0,
    precipitation: hourly.precipitation[index] ?? 0,
    windSpeed: hourly.windSpeed[index] ?? 0,
  });
}
