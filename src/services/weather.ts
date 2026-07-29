import type {
  CurrentWeather,
  DailyForecast,
  GeocodingResult,
  GeoLocation,
  HourlyForecast,
  WeatherSnapshot,
} from '@/src/types/weather';
import { getIntlLocale } from '@/src/i18n/locale';
import { tr } from '@/src/i18n/translate';

const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(tr('errors.weatherApi', { status: response.status }));
  }
  return response.json() as Promise<T>;
}

interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    cloud_cover: number;
    uv_index: number;
    precipitation: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    cloud_cover: number[];
    uv_index: number[];
    precipitation: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    apparent_temperature_min: number[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
  };
}

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'cloud_cover',
      'uv_index',
      'precipitation',
      'weather_code',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'cloud_cover',
      'uv_index',
      'precipitation',
      'weather_code',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'precipitation_probability_max',
      'uv_index_max',
    ].join(','),
    forecast_hours: '24',
    forecast_days: '5',
    timezone: 'auto',
  });

  const data = await fetchJson<ForecastResponse>(`${FORECAST_API}?${params.toString()}`);

  const current: CurrentWeather = {
    time: data.current.time,
    temperature: data.current.temperature_2m,
    apparentTemperature: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    cloudCover: data.current.cloud_cover,
    uvIndex: data.current.uv_index,
    precipitation: data.current.precipitation,
    weatherCode: data.current.weather_code,
  };

  const hourly: HourlyForecast = {
    time: data.hourly.time,
    temperature: data.hourly.temperature_2m,
    apparentTemperature: data.hourly.apparent_temperature,
    humidity: data.hourly.relative_humidity_2m,
    windSpeed: data.hourly.wind_speed_10m,
    cloudCover: data.hourly.cloud_cover,
    uvIndex: data.hourly.uv_index,
    precipitation: data.hourly.precipitation,
    weatherCode: data.hourly.weather_code,
  };

  const daily: DailyForecast = {
    days: data.daily.time.slice(0, 5).map((date, index) => ({
      date,
      weatherCode: data.daily.weather_code[index],
      temperatureMax: data.daily.temperature_2m_max[index],
      temperatureMin: data.daily.temperature_2m_min[index],
      apparentTemperatureMax: data.daily.apparent_temperature_max[index],
      apparentTemperatureMin: data.daily.apparent_temperature_min[index],
      precipitationProbabilityMax: data.daily.precipitation_probability_max[index],
      uvIndexMax: data.daily.uv_index_max[index],
    })),
  };

  return {
    location: {
      latitude,
      longitude,
      name: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
      timezone: data.timezone,
    },
    current,
    hourly,
    daily,
  };
}

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    admin1?: string;
    timezone: string;
  }>;
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query.trim()) return [];

  const params = new URLSearchParams({
    name: query.trim(),
    count: '8',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJson<GeocodingResponse>(`${GEOCODING_API}?${params.toString()}`);
  return (data.results ?? []).map((result) => ({
    id: result.id,
    name: result.admin1 ? `${result.name}, ${result.admin1}` : result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
    admin1: result.admin1,
    timezone: result.timezone ?? '',
  }));
}

export function resolveTimezone(timezone?: string): string | undefined {
  if (!timezone?.trim()) return undefined;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return timezone;
  } catch {
    return undefined;
  }
}

function getTimezoneOffsetMs(date: Date, timezone: string): number {
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const localDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  return localDate.getTime() - utcDate.getTime();
}

function isValidDate(date: Date): boolean {
  return !Number.isNaN(date.getTime());
}

/** Open-Meteo returns location-local timestamps without a zone suffix when timezone=auto. */
export function parseWeatherTime(isoTime: string, timezone?: string): Date {
  const tz = resolveTimezone(timezone);
  if (!isoTime?.trim()) {
    return new Date(Number.NaN);
  }

  if (!tz || /(?:Z|[+-]\d{2}:\d{2})$/.test(isoTime)) {
    return new Date(isoTime);
  }

  const match = isoTime.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?)?$/);
  if (!match) {
    return new Date(isoTime);
  }

  const utcGuess = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4] ?? 0),
    Number(match[5] ?? 0),
    Number(match[6] ?? 0),
  );
  const offset = getTimezoneOffsetMs(new Date(utcGuess), tz);
  const parsed = new Date(utcGuess - offset);
  return isValidDate(parsed) ? parsed : new Date(isoTime);
}

export async function fetchWeatherForLocation(location: GeoLocation): Promise<WeatherSnapshot> {
  const snapshot = await fetchWeather(location.latitude, location.longitude);
  return {
    ...snapshot,
    location: {
      ...location,
      timezone: snapshot.location.timezone,
    },
  };
}

export function getHourOfDay(isoTime: string, timezone?: string): number {
  return getHourOfDayFromDate(parseWeatherTime(isoTime, timezone), timezone);
}

export function getCurrentHourInTimezone(timezone?: string): number {
  return getHourOfDayFromDate(new Date(), timezone);
}

function getHourOfDayFromDate(date: Date, timezone?: string): number {
  if (!isValidDate(date)) return 0;

  const tz = resolveTimezone(timezone);
  if (!tz) {
    return date.getHours();
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    hour12: false,
    timeZone: tz,
  }).formatToParts(date);
  return parseInt(parts.find((part) => part.type === 'hour')?.value ?? '0', 10);
}

const TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
};

export interface FormatTimeOptions {
  hour12?: boolean;
}

function formatWithTimezone(
  date: Date,
  formatter: (options: Intl.DateTimeFormatOptions) => string,
  timezone?: string,
  formatOptions?: FormatTimeOptions,
): string {
  if (!isValidDate(date)) return '';
  const tz = resolveTimezone(timezone);
  const hour12 = formatOptions?.hour12 ?? false;
  return formatter(tz ? { timeZone: tz, hour12 } : { hour12 });
}

export function formatTime(
  isoTime: string,
  timezone?: string,
  formatOptions?: FormatTimeOptions,
): string {
  const date = parseWeatherTime(isoTime, timezone);
  return formatWithTimezone(
    date,
    (tzOptions) => date.toLocaleTimeString(getIntlLocale(), { ...TIME_FORMAT_OPTIONS, ...tzOptions }),
    timezone,
    formatOptions,
  );
}

export function formatDateTime(
  isoTime: string,
  timezone?: string,
  formatOptions?: FormatTimeOptions,
): string {
  const date = parseWeatherTime(isoTime, timezone);
  return formatWithTimezone(
    date,
    (tzOptions) => date.toLocaleString(getIntlLocale(), { weekday: 'short', ...TIME_FORMAT_OPTIONS, ...tzOptions }),
    timezone,
    formatOptions,
  );
}

function getLocalDateKey(date: Date, timezone?: string): string {
  if (!isValidDate(date)) return '';
  const tz = resolveTimezone(timezone);
  return date.toLocaleDateString('en-CA', tz ? { timeZone: tz } : undefined);
}

export function formatForecastDay(isoDate: string, timezone?: string): string {
  if (!isoDate?.trim()) return '';

  const today = getLocalDateKey(new Date(), timezone);
  if (isoDate === today) {
    return tr('common.today');
  }

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  if (isoDate === getLocalDateKey(tomorrowDate, timezone)) {
    return tr('weather.tomorrow');
  }

  const date = parseWeatherTime(`${isoDate}T12:00`, timezone);
  return formatWithTimezone(date, (tzOptions) =>
    date.toLocaleDateString(getIntlLocale(), { weekday: 'short', ...tzOptions }),
  timezone);
}
