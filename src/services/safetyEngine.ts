import type { DogProfile, SurfaceType, TemperatureUnit } from '@/src/types/dog';
import type {
  DogSafetyResult,
  HeatLevel,
  HouseholdSafetyResult,
  Verdict,
} from '@/src/types/safety';
import { getDogDisplayBreed, getPavementThresholdAdjustment, resolveDogTraits } from '@/src/utils/breeds';
import { assessHeat, compareHeatLevels, effectiveHeatTemp } from '@/src/services/heatWarnings';
import {
  assessSunPavementWarning,
  buildPavementInput,
  estimatePavementTemperature,
  getSurfaceTempForType,
  pavementRiskLevel,
  type ConditionSnapshot,
  type SunPavementWarning,
} from '@/src/services/pavement';
import { assessWinterHazards } from '@/src/services/winterHazards';
import { formatTemperature } from '@/src/utils/temperature';
import {
  filterSummaryReasons,
  markPositiveReason,
  tr,
} from '@/src/i18n/translate';

export interface SafetyEvaluationOptions {
  useLiveHour?: boolean;
  temperatureUnit?: TemperatureUnit;
}

const VERDICT_ORDER: Verdict[] = ['safe', 'caution', 'unsafe'];

/** Warm-air floor when only grass is enabled — grass alone must not read "safe" on hot days. */
const GRASS_ONLY_AMBIENT_CAUTION = 22;
const GRASS_ONLY_AMBIENT_STRONG = 26;

function surfaceLabel(surfaceType: SurfaceType): string {
  return tr(`surfaces.${surfaceType}`);
}

function worstVerdict(a: Verdict, b: Verdict): Verdict {
  return VERDICT_ORDER.indexOf(a) >= VERDICT_ORDER.indexOf(b) ? a : b;
}

function isGrassOnlySurfaces(surfaceTypes: SurfaceType[]): boolean {
  return surfaceTypes.length > 0 && surfaceTypes.every((surface) => surface === 'grass');
}

function filterPositiveReasons(reasons: string[]): string[] {
  return filterSummaryReasons(reasons);
}

function applyGrassOnlyAmbientCap(
  result: DogSafetyResult,
  conditions: ConditionSnapshot,
): DogSafetyResult {
  const heatTemp = effectiveHeatTemp(conditions.temperature, conditions.apparentTemperature);
  if (heatTemp < GRASS_ONLY_AMBIENT_CAUTION) return result;

  let verdict = result.verdict;
  const reasons = filterPositiveReasons([...result.reasons]);

  if (heatTemp >= GRASS_ONLY_AMBIENT_STRONG && verdict !== 'unsafe') {
    verdict = worstVerdict(verdict, 'caution');
    reasons.unshift(tr('safety.reasons.hardSurfaceCaution'));
  } else if (verdict === 'safe') {
    verdict = 'caution';
    reasons.unshift(tr('safety.reasons.hardSurfaceCaution'));
  }

  if (reasons.length === 0) {
    reasons.push(
      markPositiveReason(
        tr('safety.reasons.conditionsGoodGrass', { dogName: result.dog.name }),
      ),
    );
  }

  return { ...result, verdict, reasons };
}

function mergeGrassWithHardSurfaceReference(
  grassResult: DogSafetyResult,
  hardResult: DogSafetyResult,
): DogSafetyResult {
  let verdict = grassResult.verdict;
  let reasons = filterPositiveReasons([...grassResult.reasons]);

  if (hardResult.verdict === 'unsafe' && grassResult.verdict === 'safe') {
    verdict = 'caution';
    reasons.unshift(tr('safety.reasons.hardSurfaceUnsafe'));
  } else if (hardResult.verdict === 'caution' && grassResult.verdict === 'safe') {
    verdict = 'caution';
    reasons.unshift(tr('safety.reasons.hardSurfaceCaution'));
  } else {
    verdict = worstVerdict(grassResult.verdict, hardResult.verdict);
    if (hardResult.verdict !== 'safe' && grassResult.verdict === 'safe') {
      const hardReasons = filterPositiveReasons(hardResult.reasons);
      if (hardReasons.length > 0) {
        reasons.unshift(tr('safety.reasons.hardSurfacesPrefix', { reason: hardReasons[0] }));
      }
    }
  }

  if (reasons.length === 0) {
    reasons.push(
      markPositiveReason(
        tr('safety.reasons.conditionsGood', { dogName: grassResult.dog.name }),
      ),
    );
  }

  return {
    ...grassResult,
    verdict,
    reasons,
    heat:
      compareHeatLevels(grassResult.heat.level, hardResult.heat.level) === hardResult.heat.level
        ? hardResult.heat
        : grassResult.heat,
  };
}

export function evaluateDogSafety(
  dog: DogProfile,
  conditions: ConditionSnapshot,
  surfaceType: SurfaceType,
  timezone?: string,
  options?: SafetyEvaluationOptions,
): DogSafetyResult {
  const traits = resolveDogTraits(dog);
  const unit = options?.temperatureUnit ?? 'celsius';
  const fmt = (value: number) => formatTemperature(value, unit);
  const pavementInput = buildPavementInput(conditions, surfaceType, timezone, {
    useLiveHour: options?.useLiveHour,
  });
  const pavement = estimatePavementTemperature(pavementInput);
  const surfaceTemp = getSurfaceTempForType(pavement, surfaceType);
  const pavementAdjustment = getPavementThresholdAdjustment(traits);
  const pavementRisk = pavementRiskLevel(surfaceTemp, pavementAdjustment);

  const heat = assessHeat({
    airTemp: conditions.temperature,
    feelsLike: conditions.apparentTemperature,
    humidity: conditions.humidity,
    traits,
  });

  const winterHazards = assessWinterHazards({
    airTemp: conditions.temperature,
    feelsLike: conditions.apparentTemperature,
    precipitation: conditions.precipitation,
    weatherCode: conditions.weatherCode,
    humidity: conditions.humidity,
    traits,
    temperatureUnit: unit,
  });

  const reasons: string[] = [];
  let verdict: Verdict = 'safe';

  if (pavementRisk === 'unsafe') {
    verdict = 'unsafe';
    reasons.push(
      tr('safety.reasons.pavementTooHot', {
        surface: surfaceLabel(surfaceType),
        temp: fmt(surfaceTemp),
        dogName: dog.name,
        breed: getDogDisplayBreed(dog),
      }),
    );
  }

  if (heat.level === 'danger') {
    verdict = 'unsafe';
    reasons.push(
      tr('safety.reasons.heatstrokeRisk', {
        temp: fmt(conditions.apparentTemperature),
      }),
    );
  }

  if (pavementRisk === 'caution' && verdict !== 'unsafe') {
    verdict = 'caution';
    reasons.push(
      surfaceType === 'grass'
        ? tr('safety.reasons.grassWarmSun', { temp: fmt(surfaceTemp) })
        : tr('safety.reasons.pavementWarm', {
            surface: surfaceLabel(surfaceType),
            temp: fmt(surfaceTemp),
          }),
    );
  }

  if (heat.level === 'warning' && verdict !== 'unsafe') {
    verdict = 'caution';
    reasons.push(heat.message);
  }

  if (heat.level === 'watch' && verdict === 'safe') {
    verdict = 'caution';
    reasons.push(heat.message);
  }

  for (const hazard of winterHazards) {
    if (hazard.severity === 'unsafe') {
      verdict = 'unsafe';
      reasons.push(hazard.message);
    } else if (hazard.severity === 'caution' && verdict === 'safe') {
      verdict = 'caution';
      reasons.push(hazard.message);
    }
  }

  if (reasons.length === 0) {
    reasons.push(
      markPositiveReason(tr('safety.reasons.conditionsGood', { dogName: dog.name })),
    );
  }

  let result: DogSafetyResult = {
    dog,
    verdict,
    reasons,
    pavement,
    heat,
    winterHazards,
  };

  if (surfaceType === 'grass') {
    result = applyGrassOnlyAmbientCap(result, conditions);
  }

  return result;
}

export function evaluateHouseholdSafety(
  dogs: DogProfile[],
  conditions: ConditionSnapshot,
  surfaceType: SurfaceType,
  timezone?: string,
  options?: SafetyEvaluationOptions,
): HouseholdSafetyResult {
  if (dogs.length === 0) {
    return {
      verdict: 'caution',
      results: [],
      worstHeatLevel: 'none',
      allWinterHazards: [],
    };
  }

  const results = dogs.map((dog) =>
    evaluateDogSafety(dog, conditions, surfaceType, timezone, options),
  );
  const verdict = results.reduce((worst, result) => worstVerdict(worst, result.verdict), 'safe' as Verdict);
  const worstHeatLevel = results.reduce(
    (worst, result) => compareHeatLevels(worst, result.heat.level),
    'none' as HeatLevel,
  );
  const allWinterHazards = results.flatMap((result) => result.winterHazards);

  return {
    verdict,
    results,
    worstHeatLevel,
    allWinterHazards,
  };
}

/** Uses the strictest verdict across each enabled surface type. */
export function evaluateHouseholdSafetyForSurfaces(
  dogs: DogProfile[],
  conditions: ConditionSnapshot,
  surfaceTypes: SurfaceType[],
  timezone?: string,
  options?: SafetyEvaluationOptions,
): HouseholdSafetyResult {
  const surfaces = surfaceTypes.length > 0 ? surfaceTypes : (['asphalt'] as SurfaceType[]);
  if (surfaces.length === 1) {
    return evaluateHouseholdSafety(dogs, conditions, surfaces[0], timezone, options);
  }

  if (dogs.length === 0) {
    return {
      verdict: 'caution',
      results: [],
      worstHeatLevel: 'none',
      allWinterHazards: [],
    };
  }

  const results = dogs.map((dog) => {
    if (isGrassOnlySurfaces(surfaces)) {
      const grassResult = evaluateDogSafety(dog, conditions, 'grass', timezone, options);
      const asphaltReference = evaluateDogSafety(dog, conditions, 'asphalt', timezone, options);
      return mergeGrassWithHardSurfaceReference(grassResult, asphaltReference);
    }

    const perSurface = surfaces.map((surfaceType) =>
      evaluateDogSafety(dog, conditions, surfaceType, timezone, options),
    );
    return perSurface.reduce((worst, result) =>
      VERDICT_ORDER.indexOf(result.verdict) >= VERDICT_ORDER.indexOf(worst.verdict) ? result : worst,
    );
  });

  const verdict = results.reduce((worst, result) => worstVerdict(worst, result.verdict), 'safe' as Verdict);
  const worstHeatLevel = results.reduce(
    (worst, result) => compareHeatLevels(worst, result.heat.level),
    'none' as HeatLevel,
  );
  const allWinterHazards = results.flatMap((result) => result.winterHazards);

  return {
    verdict,
    results,
    worstHeatLevel,
    allWinterHazards,
  };
}

export function verdictLabel(verdict: Verdict): string {
  switch (verdict) {
    case 'safe':
      return tr('verdict.safeToWalk');
    case 'caution':
      return tr('verdict.useCaution');
    default:
      return tr('verdict.notSafe');
  }
}

export function verdictColor(verdict: Verdict): string {
  switch (verdict) {
    case 'safe':
      return '#2E7D32';
    case 'caution':
      return '#F9A825';
    default:
      return '#C62828';
  }
}

export function heatLevelColor(level: HeatLevel): string {
  switch (level) {
    case 'watch':
      return '#FFB300';
    case 'warning':
      return '#FB8C00';
    case 'danger':
      return '#C62828';
    default:
      return '#2E7D32';
  }
}

export function heatLevelLabel(level: HeatLevel): string {
  switch (level) {
    case 'watch':
      return tr('heat.level.watch');
    case 'warning':
      return tr('heat.level.warning');
    case 'danger':
      return tr('heat.level.danger');
    default:
      return tr('heat.level.none');
  }
}

/** Worst sun-on-pavement warning across dogs and enabled surfaces. */
export function getHouseholdSunPavementWarning(
  dogs: DogProfile[],
  conditions: ConditionSnapshot,
  surfaceTypes: SurfaceType[],
  timezone?: string,
  options?: SafetyEvaluationOptions,
): SunPavementWarning | null {
  if (dogs.length === 0) return null;

  const surfaces = surfaceTypes.length > 0 ? surfaceTypes : (['asphalt'] as SurfaceType[]);
  let worst: SunPavementWarning | null = null;

  for (const dog of dogs) {
    const traits = resolveDogTraits(dog);
    const pavementAdjustment = getPavementThresholdAdjustment(traits);

    for (const surfaceType of surfaces) {
      const warning = assessSunPavementWarning(
        conditions,
        surfaceType,
        pavementAdjustment,
        timezone,
        { useLiveHour: options?.useLiveHour, temperatureUnit: options?.temperatureUnit },
      );
      if (!warning) continue;
      if (
        !worst ||
        (warning.severity === 'unsafe' && worst.severity !== 'unsafe') ||
        warning.surfaceTemp > worst.surfaceTemp
      ) {
        worst = warning;
      }
    }
  }

  return worst;
}
