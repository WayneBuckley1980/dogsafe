import type { DogTraits, TemperatureUnit } from '@/src/types/dog';
import type { WinterHazard } from '@/src/types/safety';
import { getColdThresholdAdjustment } from '@/src/utils/breeds';
import { formatTemperature } from '@/src/utils/temperature';
import { tr } from '@/src/i18n/translate';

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
      message: tr('winter.ice.possible'),
      tip: tr('winter.ice.tip'),
    });
  }

  if (input.airTemp <= saltThreshold && input.airTemp > -5) {
    hazards.push({
      type: 'salt',
      severity: 'caution',
      message: tr('winter.salt.message'),
      tip: tr('winter.salt.tip'),
    });
  }

  if (input.feelsLike <= frostbiteThreshold) {
    const unit = input.temperatureUnit ?? 'celsius';
    hazards.push({
      type: 'frostbite',
      severity: input.feelsLike <= frostbiteThreshold - 5 ? 'unsafe' : 'caution',
      message: tr('winter.frostbite.message', {
        temp: formatTemperature(input.feelsLike, unit),
      }),
      tip: tr('winter.frostbite.tip'),
    });
  }

  if (isFreezingPrecip(input.weatherCode) && input.airTemp <= 2) {
    hazards.push({
      type: 'ice',
      severity: 'unsafe',
      message: tr('winter.freezingPrecip.message'),
      tip: tr('winter.freezingPrecip.tip'),
    });
  }

  return dedupeHazards(hazards);
}
