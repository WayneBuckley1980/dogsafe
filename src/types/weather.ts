import type { SurfaceType } from './dog';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface GeoLocation extends Coordinates {
  name: string;
  country?: string;
  timezone: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  uvIndex: number;
  precipitation: number;
  weatherCode: number;
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  apparentTemperature: number[];
  humidity: number[];
  windSpeed: number[];
  cloudCover: number[];
  uvIndex: number[];
  precipitation: number[];
  weatherCode: number[];
}

export interface DailyForecastDay {
  date: string;
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  apparentTemperatureMax: number;
  apparentTemperatureMin: number;
  precipitationProbabilityMax: number;
  uvIndexMax: number;
}

export interface DailyForecast {
  days: DailyForecastDay[];
}

export interface WeatherSnapshot {
  location: GeoLocation;
  current: CurrentWeather;
  hourly: HourlyForecast;
  daily?: DailyForecast;
}

export interface WeatherConditions {
  airTemp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  uvIndex: number;
  precipitation: number;
  weatherCode: number;
  hourOfDay: number;
  surfaceType: SurfaceType;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  timezone: string;
}
