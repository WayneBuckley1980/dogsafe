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
  watchAir: 28,
  watchFeelsLike: 30,
  warningAir: 32,
  warningFeelsLike: 35,
  dangerAir: 35,
  dangerFeelsLike: 38,
};

const CAR_WARNING_AIR_TEMP = 24;

export function assessHeat(input: HeatInput): HeatAssessment {
  const adjustment = getHeatThresholdAdjustment(input.traits, input.humidity);
  const humidHeatBonus = input.humidity >= 70 && input.airTemp >= 28;

  const watchAir = BASE_THRESHOLDS.watchAir - adjustment;
  const watchFeelsLike = BASE_THRESHOLDS.watchFeelsLike - adjustment;
  const warningAir = BASE_THRESHOLDS.warningAir - adjustment;
  const warningFeelsLike = BASE_THRESHOLDS.warningFeelsLike - adjustment;
  const dangerAir = BASE_THRESHOLDS.dangerAir - adjustment;
  const dangerFeelsLike = BASE_THRESHOLDS.dangerFeelsLike - adjustment;

  let level: HeatLevel = 'none';
  let message = 'Temperatures are comfortable for walking.';

  if (
    input.airTemp >= dangerAir ||
    input.feelsLike >= dangerFeelsLike ||
    (humidHeatBonus && input.airTemp >= warningAir)
  ) {
    level = 'danger';
    message = 'Avoid outdoor exercise; heatstroke risk is high. Walk only if essential, in shade, with water.';
  } else if (
    input.airTemp >= warningAir ||
    input.feelsLike >= warningFeelsLike ||
    humidHeatBonus
  ) {
    level = 'warning';
    message = 'Limit exercise and keep walks short. Brachycephalic, senior, and puppy dogs are at elevated risk.';
  } else if (input.airTemp >= watchAir || input.feelsLike >= watchFeelsLike) {
    level = 'watch';
    message = 'Short walks only; bring water and avoid midday sun.';
  }

  return {
    level,
    message,
    showCarWarning: input.airTemp >= CAR_WARNING_AIR_TEMP,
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
