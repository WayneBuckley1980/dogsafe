import type { DogTraits, TemperatureUnit } from '@/src/types/dog';
import type { WinterHazard } from '@/src/types/safety';
import { getColdThresholdAdjustment } from '@/src/utils/breeds';
import { formatTemperature } from '@/src/utils/temperature';

interface WinterInput {
  airTemp: number;
  feelsLike: number;
  precipitation: number;
  weatherCode: number;
  humidity: number;
  traits: DogTraits;
  temperatureUnit?: TemperatureUnit;
}

function isIcyWeatherCode(code: number): boolean {
  return [71, 73, 75, 77, 85, 86].includes(code);
}

function isFreezingPrecip(code: number): boolean {
  return [66, 67, 71, 73, 75, 77, 85, 86].includes(code);
}

function dedupeHazards(hazards: WinterHazard[]): WinterHazard[] {
  const seen = new Set<string>();
  return hazards.filter((hazard) => {
    const key = `${hazard.type}-${hazard.severity}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function assessWinterHazards(input: WinterInput): WinterHazard[] {
  const hazards: WinterHazard[] = [];
  const coldAdjustment = getColdThresholdAdjustment(input.traits);
  const frostbiteThreshold = -7 + coldAdjustment;
  const saltThreshold = 3 + coldAdjustment;

  if (
    input.airTemp <= 0 &&
    (input.precipitation > 0 || isIcyWeatherCode(input.weatherCode) || input.humidity >= 80)
  ) {
    hazards.push({
      type: 'ice',
      severity: input.airTemp <= -2 ? 'unsafe' : 'caution',
      message: 'Icy surfaces possible — slip and paw injury risk.',
      tip: 'Consider booties and keep walks on cleared paths.',
    });
  }

  if (input.airTemp <= saltThreshold && input.airTemp > -5) {
    hazards.push({
      type: 'salt',
      severity: 'caution',
      message: 'Road salt and de-icers may be on pavements.',
      tip: 'Rinse paws after walks and avoid licking treated surfaces.',
    });
  }

  if (input.feelsLike <= frostbiteThreshold) {
    const unit = input.temperatureUnit ?? 'celsius';
    hazards.push({
      type: 'frostbite',
      severity: input.feelsLike <= frostbiteThreshold - 5 ? 'unsafe' : 'caution',
      message: `Wind chill feels like ${formatTemperature(input.feelsLike, unit)} — frostbite risk for exposed paws and ears.`,
      tip: 'Limit time outside; use booties and a coat for thin-coated or small dogs.',
    });
  }

  if (isFreezingPrecip(input.weatherCode) && input.airTemp <= 2) {
    hazards.push({
      type: 'ice',
      severity: 'unsafe',
      message: 'Freezing precipitation — avoid hard surfaces.',
      tip: 'Wait for conditions to improve or walk on indoor alternatives.',
    });
  }

  return dedupeHazards(hazards);
}
