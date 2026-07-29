import type { DogTraits } from '@/src/types/dog';
import type { HeatAssessment, HeatLevel } from '@/src/types/safety';
import { getHeatThresholdAdjustment } from '@/src/utils/breeds';
import { tr, trArray } from '@/src/i18n/translate';

interface HeatInput {
  airTemp: number;
  feelsLike: number;
  humidity: number;
  traits: DogTraits;
}

/** Aligned with RSPCA/Blue Cross/PDSA: limit exercise above ~20°C; avoid walks in strong heat. */
const BASE_THRESHOLDS = {
  watchFeelsLike: 24,
  warningFeelsLike: 28,
  dangerFeelsLike: 32,
};

const CAR_WARNING_AIR_TEMP = 24;

/** Open-Meteo apparent_temperature reflects heat index in warm, humid conditions. */
export function effectiveHeatTemp(airTemp: number, feelsLike: number): number {
  return Math.max(airTemp, feelsLike);
}

export function assessHeat(input: HeatInput): HeatAssessment {
  const adjustment = getHeatThresholdAdjustment(input.traits, input.humidity);
  const heatTemp = effectiveHeatTemp(input.airTemp, input.feelsLike);
  const humidHeatBonus = input.humidity >= 70 && heatTemp >= 24;

  const watchThreshold = BASE_THRESHOLDS.watchFeelsLike - adjustment;
  const warningThreshold = BASE_THRESHOLDS.warningFeelsLike - adjustment;
  const dangerThreshold = BASE_THRESHOLDS.dangerFeelsLike - adjustment;

  let level: HeatLevel = 'none';
  let message = tr('heat.message.comfortable');

  if (heatTemp >= dangerThreshold || (humidHeatBonus && heatTemp >= warningThreshold)) {
    level = 'danger';
    message = tr('heat.message.danger');
  } else if (heatTemp >= warningThreshold || humidHeatBonus) {
    level = 'warning';
    message = tr('heat.message.warning');
  } else if (heatTemp >= watchThreshold) {
    level = 'watch';
    message = tr('heat.message.watch');
  }

  return {
    level,
    message,
    showCarWarning: heatTemp >= CAR_WARNING_AIR_TEMP,
    showHeatstrokePanel: level === 'warning' || level === 'danger',
  };
}

export function compareHeatLevels(a: HeatLevel, b: HeatLevel): HeatLevel {
  const order: HeatLevel[] = ['none', 'watch', 'warning', 'danger'];
  return order.indexOf(a) >= order.indexOf(b) ? a : b;
}

export function getHeatstrokeSigns(): string[] {
  return trArray('heat.heatstroke.signs');
}

export function getHeatstrokeActions(): string[] {
  return trArray('heat.heatstroke.actions');
}

export function getCarWarning(): string {
  return tr('heat.carWarning');
}
