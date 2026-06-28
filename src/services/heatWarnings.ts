import type { DogTraits } from '@/src/types/dog';
import type { HeatAssessment, HeatLevel } from '@/src/types/safety';
import { getHeatThresholdAdjustment } from '@/src/utils/breeds';

interface HeatInput {
  airTemp: number;
  feelsLike: number;
  humidity: number;
  traits: DogTraits;
}

const BASE_THRESHOLDS = {
  watchFeelsLike: 30,
  warningFeelsLike: 35,
  dangerFeelsLike: 38,
};

const CAR_WARNING_AIR_TEMP = 24;

/** Open-Meteo apparent_temperature reflects heat index in warm, humid conditions. */
export function effectiveHeatTemp(airTemp: number, feelsLike: number): number {
  return Math.max(airTemp, feelsLike);
}

export function assessHeat(input: HeatInput): HeatAssessment {
  const adjustment = getHeatThresholdAdjustment(input.traits, input.humidity);
  const heatTemp = effectiveHeatTemp(input.airTemp, input.feelsLike);
  const humidHeatBonus = input.humidity >= 70 && heatTemp >= 28;

  const watchThreshold = BASE_THRESHOLDS.watchFeelsLike - adjustment;
  const warningThreshold = BASE_THRESHOLDS.warningFeelsLike - adjustment;
  const dangerThreshold = BASE_THRESHOLDS.dangerFeelsLike - adjustment;

  let level: HeatLevel = 'none';
  let message = 'Temperatures are comfortable for walking.';

  if (heatTemp >= dangerThreshold || (humidHeatBonus && heatTemp >= warningThreshold)) {
    level = 'danger';
    message = 'Avoid outdoor exercise; heatstroke risk is high. Walk only if essential, in shade, with water.';
  } else if (heatTemp >= warningThreshold || humidHeatBonus) {
    level = 'warning';
    message = 'Limit exercise and keep walks short. Brachycephalic, senior, and puppy dogs are at elevated risk.';
  } else if (heatTemp >= watchThreshold) {
    level = 'watch';
    message = 'Short walks only; bring water and avoid midday sun.';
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

export const HEATSTROKE_SIGNS = [
  'Excessive panting or difficulty breathing',
  'Drooling more than usual',
  'Lethargy or weakness',
  'Vomiting or diarrhea',
  'Collapse or unresponsiveness',
];

export const HEATSTROKE_ACTIONS = [
  'Move your dog to shade or air conditioning immediately',
  'Offer small amounts of cool (not ice-cold) water',
  'Apply cool (not cold) water to paws, belly, and ears',
  'Contact your vet if symptoms persist or worsen',
];

export const CAR_WARNING =
  'Never leave dogs in parked cars. Even on mild days, car interiors can become dangerously hot within minutes.';
