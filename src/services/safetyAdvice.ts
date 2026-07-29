import type { SurfaceType } from '@/src/types/dog';
import type { DogSafetyResult, HeatLevel, Verdict, WinterHazard } from '@/src/types/safety';
import type { IndoorActivity } from '@/src/services/indoorActivities';
import { getIndoorActivitiesForConditions } from '@/src/services/indoorActivities';
import { filterSummaryReasons, tr, trArray } from '@/src/i18n/translate';

export interface AdviceSection {
  title: string;
  body?: string;
  items?: string[];
  activities?: IndoorActivity[];
}

function cautionWalkTips(): string[] {
  return trArray('advice.cautionWalkTips');
}

function unsafeWalkTips(): string[] {
  return trArray('advice.unsafeWalkTips');
}

function coldWalkTips(): string[] {
  return trArray('advice.coldWalkTips');
}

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
      title: tr('advice.indoorInsteadTitle'),
      body: tr('advice.indoorInsteadColdBody'),
      activities,
    };
  }

  if (hot) {
    return {
      title: tr('advice.indoorInsteadTitle'),
      body: tr('advice.indoorInsteadHotBody'),
      activities,
    };
  }

  return {
    title: tr('advice.indoorTitle'),
    body: tr('advice.indoorDefaultBody'),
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
      title: tr('advice.whyThisRating'),
      items: input.reasons,
    });
  }

  if (input.verdict === 'caution') {
    sections.push({
      title: tr('advice.whatYouShouldDo'),
      items: hot ? cautionWalkTips() : cold ? coldWalkTips() : cautionWalkTips().slice(0, 4),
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
      title: tr('advice.whatYouShouldDo'),
      body: hot
        ? tr('advice.unsafeHotBody')
        : cold
          ? tr('advice.unsafeColdBody')
          : tr('advice.unsafeGenericBody'),
      items: hot
        ? unsafeWalkTips()
        : cold
          ? [...unsafeWalkTips().slice(0, 3), ...coldWalkTips()]
          : unsafeWalkTips(),
    });
    sections.push(getAlternativeActivities(
      input.airTemp,
      input.feelsLike,
      input.worstHeatLevel,
      input.winterHazards,
    ));
  }

  const mentionsSurface = input.reasons?.some(
    (reason) =>
      reason.toLowerCase().includes('estimated') ||
      reason.toLowerCase().includes('asphalt') ||
      reason.toLowerCase().includes('concrete') ||
      reason.toLowerCase().includes('grass') ||
      reason.toLowerCase().includes('tarmac') ||
      reason.toLowerCase().includes('pavement'),
  );

  if (mentionsSurface || hot) {
    sections.push({
      title: tr('advice.surfaceEstimateTitle'),
      body: tr('advice.pavementExplanation'),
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
    reasons: filterSummaryReasons(result.reasons),
  });
}

export function getHazardAdvice(hazard: WinterHazard): AdviceSection[] {
  return [
    {
      title: hazard.message,
      body: hazard.tip,
    },
    {
      title: tr('advice.whatYouShouldDo'),
      items:
        hazard.severity === 'unsafe'
          ? [...unsafeWalkTips().slice(0, 3), ...coldWalkTips()]
          : coldWalkTips(),
    },
    {
      title: tr('advice.indoorInsteadTitle'),
      body: tr('advice.indoorRiskyBody'),
      activities: getIndoorActivitiesForConditions(false, true),
    },
  ];
}

export function getPavementAdvice(surfaceType: SurfaceType): AdviceSection[] {
  return [
    {
      title: tr('advice.estimatedSurfaceTitle'),
      body: tr('advice.pavementExplanation'),
    },
    {
      title: tr('advice.beforeYouWalk'),
      items: trArray('advice.beforeYouWalkItems'),
    },
    {
      title: tr('advice.aboutSurfaceTitle', { surface: tr(`surfaces.${surfaceType}`) }),
      body: tr(`advice.aboutSurface.${surfaceType}`),
    },
  ];
}

export function getPavementExplanation(): string {
  return tr('advice.pavementExplanation');
}

export function getCautionWalkTips(): string[] {
  return cautionWalkTips();
}
