import { tr } from '@/src/i18n/translate';

export function weatherCodeLabel(code: number): string {
  if (code === 0) return tr('weather.codes.clear');
  if (code <= 3) return tr('weather.codes.cloudy');
  if (code <= 48) return tr('weather.codes.fog');
  if (code <= 57) return tr('weather.codes.drizzle');
  if (code <= 67) return tr('weather.codes.rain');
  if (code <= 77) return tr('weather.codes.snow');
  if (code <= 82) return tr('weather.codes.showers');
  if (code <= 86) return tr('weather.codes.snowShowers');
  if (code <= 99) return tr('weather.codes.thunderstorm');
  return tr('weather.codes.unknown');
}

export function weatherCodeEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code <= 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 57) return '🌦️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌦️';
  if (code <= 86) return '🌨️';
  if (code <= 99) return '⛈️';
  return '🌡️';
}
