import type { TemperatureUnit } from '@/src/types/dog';

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemperature(value: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') {
    return `${Math.round(celsiusToFahrenheit(value))}°F`;
  }
  return `${Math.round(value)}°C`;
}

export function formatTemperaturePrecise(value: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') {
    return `${Math.round(celsiusToFahrenheit(value))}°F`;
  }
  return `${Math.round(value * 10) / 10}°C`;
}
