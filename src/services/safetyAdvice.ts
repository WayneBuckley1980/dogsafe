import type { SurfaceType } from '@/src/types/dog';
import type { DogSafetyResult, HeatLevel, Verdict, WinterHazard } from '@/src/types/safety';
import type { IndoorActivity } from '@/src/services/indoorActivities';
import { getIndoorActivitiesForConditions } from '@/src/services/indoorActivities';

export interface AdviceSection {
  title: string;
  body?: string;
  items?: string[];
  activities?: IndoorActivity[];
}

export const PAVEMENT_ESTIMATE_EXPLANATION =
  'DogSafe does not measure pavement directly. We estimate surface temperature from live weather data — air temperature, UV index, cloud cover, wind speed, time of day, and your chosen surface type (asphalt, concrete, or grass). Sunny asphalt absorbs the most heat; grass and shade stay cooler. These figures are screening tools only. Always use the 7-second hand test on the actual surface before walking.';

export const CAUTION_WALK_TIPS = [
  'Walk early morning or late evening when surfaces are cooler',
  'Stay on grass, dirt paths, or shaded routes — avoid hot asphalt',
  'Bring water and take frequent breaks in the shade',
  'Keep walks short (5–15 minutes depending on your dog)',
  'Check paw pads during and after the walk',
  'Watch for heavy panting, slowing down, or seeking shade',
];

export const UNSAFE_WALK_TIPS = [
  'Skip the walk unless it is essential (e.g. toilet break only)',
  'If you must go out, stay on grass for 2–3 minutes maximum',
  'Never walk on hot asphalt, concrete, or sand in these conditions',
  'Keep your dog indoors in air conditioning or a cool, shaded room',
  'Offer fresh water and monitor for signs of heat or cold stress',
  'Check the Walk Times tab for safer windows later today',
];

export const COLD_WALK_TIPS = [
  'Use a well-fitted coat for thin-coated, small, or senior dogs',
  'Consider booties to protect paws from ice, salt, and grit',
  'Keep walks shorter and watch for lifting paws or shivering',
  'Rinse and dry paws after walks if salt or de-icer may be present',
  'Avoid icy paths — stick to cleared, gritted routes where possible',
  'Dry your dog thoroughly when you come back inside',
];

function isColdConditions(airTemp: number, feelsLike: number, hazards: WinterHazard[]): boolean {
  if (hazards.length > 0) return true;
  return airTemp <= 5 || feelsLike <= 0;
}

function isHotConditions(worstHeatLevel: HeatLevel, airTemp: number, feelsLike: number): boolean {
  if (worstHeatLevel !== 'none') return true;
  return airTemp >= 24 || feelsLike >= 26;
}

export function getAlternativeActivities(
  airTemp: number,
  feelsLike: number,
  worstHeatLevel: HeatLevel,
  winterHazards: WinterHazard[],
): AdviceSection {
  const cold = isColdConditions(airTemp, feelsLike, winterHazards);
  const hot = isHotConditions(worstHeatLevel, airTemp, feelsLike);
  const activities = getIndoorActivitiesForConditions(hot, cold);

  if (cold && !hot) {
    return {
      title: 'Indoor activities instead of a walk',
      body: 'When it is too cold or icy outside, tap an activity below for a step-by-step guide.',
      activities,
    };
  }

  if (hot) {
    return {
      title: 'Indoor activities instead of a walk',
      body: 'When it is too hot for paw-safe walking, tap an activity below for a step-by-step guide.',
      activities,
    };
  }

  return {
    title: 'Indoor activities',
    body: 'Tap an activity below for step-by-step enrichment ideas you can do at home.',
    activities,
  };
}

export function getVerdictAdvice(input: {
  verdict: Verdict;
  worstHeatLevel: HeatLevel;
  airTemp: number;
  feelsLike: number;
  winterHazards: WinterHazard[];
  surfaceType: SurfaceType;
  reasons?: string[];
}): AdviceSection[] {
  const sections: AdviceSection[] = [];
  const cold = isColdConditions(input.airTemp, input.feelsLike, input.winterHazards);
  const hot = isHotConditions(input.worstHeatLevel, input.airTemp, input.feelsLike);

  if (input.reasons && input.reasons.length > 0) {
    sections.push({
      title: 'Why this rating',
      items: input.reasons,
    });
  }

  if (input.verdict === 'caution') {
    sections.push({
      title: 'What you should do',
      items: hot
        ? CAUTION_WALK_TIPS
        : cold
          ? COLD_WALK_TIPS
          : [...CAUTION_WALK_TIPS.slice(0, 4), ...COLD_WALK_TIPS.slice(0, 2)],
    });
    sections.push(getAlternativeActivities(
      input.airTemp,
      input.feelsLike,
      input.worstHeatLevel,
      input.winterHazards,
    ));
  }

  if (input.verdict === 'unsafe') {
    sections.push({
      title: 'What you should do',
      body: hot
        ? 'Conditions are not safe for normal walks. Protect your dog from heat and hot surfaces.'
        : cold
          ? 'Conditions are not safe for normal walks. Protect your dog from cold, ice, and treated surfaces.'
          : 'Conditions are not safe for a normal walk right now.',
      items: hot ? UNSAFE_WALK_TIPS : cold ? [...UNSAFE_WALK_TIPS.slice(0, 3), ...COLD_WALK_TIPS] : UNSAFE_WALK_TIPS,
    });
    sections.push(getAlternativeActivities(
      input.airTemp,
      input.feelsLike,
      input.worstHeatLevel,
      input.winterHazards,
    ));
  }

  const mentionsSurface = input.reasons?.some(
    (reason) => reason.includes('Estimated') || reason.toLowerCase().includes('asphalt') || reason.toLowerCase().includes('concrete') || reason.toLowerCase().includes('grass'),
  );

  if (mentionsSurface || hot) {
    sections.push({
      title: 'How we estimate surface temperature',
      body: PAVEMENT_ESTIMATE_EXPLANATION.replace('asphalt, concrete, or grass', input.surfaceType === 'grass' ? 'grass' : input.surfaceType === 'concrete' ? 'concrete' : 'asphalt'),
    });
  }

  return sections;
}

export function getDogVerdictAdvice(
  result: DogSafetyResult,
  surfaceType: SurfaceType,
  airTemp: number,
  feelsLike: number,
): AdviceSection[] {
  return getVerdictAdvice({
    verdict: result.verdict,
    worstHeatLevel: result.heat.level,
    airTemp,
    feelsLike,
    winterHazards: result.winterHazards,
    surfaceType,
    reasons: result.reasons.filter((reason) => !reason.startsWith('Conditions look good')),
  });
}

export function getHazardAdvice(hazard: WinterHazard): AdviceSection[] {
  return [
    {
      title: hazard.message,
      body: hazard.tip,
    },
    {
      title: 'What you should do',
      items: hazard.severity === 'unsafe' ? [...UNSAFE_WALK_TIPS.slice(0, 3), ...COLD_WALK_TIPS] : COLD_WALK_TIPS,
    },
    {
      title: 'Indoor activities instead of a walk',
      body: 'When outdoor conditions are risky, tap an activity below for a step-by-step guide.',
      activities: getIndoorActivitiesForConditions(false, true),
    },
  ];
}

export function getPavementAdvice(surfaceType: SurfaceType): AdviceSection[] {
  return [
    {
      title: 'Estimated surface temperatures',
      body: PAVEMENT_ESTIMATE_EXPLANATION,
    },
    {
      title: 'Before you walk',
      items: [
        'Press the back of your hand on the pavement for 7 seconds',
        'If it is uncomfortable for you, it is too hot for paw pads',
        'Prefer grass, shade, and early morning or evening walks in warm weather',
        'These estimates cannot replace checking the actual surface your dog will walk on',
      ],
    },
    {
      title: `About ${surfaceType} surfaces`,
      body:
        surfaceType === 'grass'
          ? 'Grass stays cooler than hard surfaces but can still warm up in direct sun. Shaded grass is usually the safest option in hot weather.'
          : surfaceType === 'concrete'
            ? 'Concrete heats up less than asphalt but can still burn paws on hot, sunny days.'
            : 'Asphalt absorbs the most heat and can reach temperatures far above air temperature in direct sun.',
    },
  ];
}
