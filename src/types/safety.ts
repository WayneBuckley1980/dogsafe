import type { DogProfile } from './dog';

export type Verdict = 'safe' | 'caution' | 'unsafe';
export type HeatLevel = 'none' | 'watch' | 'warning' | 'danger';

export interface PavementEstimate {
  sunnySurface: number;
  shadeSurface: number;
  grassSurface: number;
}

export interface HeatAssessment {
  level: HeatLevel;
  message: string;
  showCarWarning: boolean;
  showHeatstrokePanel: boolean;
}

export interface WinterHazard {
  type: 'ice' | 'salt' | 'frostbite';
  severity: 'caution' | 'unsafe';
  message: string;
  tip: string;
  messageKey?: string;
  tipKey?: string;
  messageParams?: Record<string, unknown>;
}

export interface DogSafetyResult {
  dog: DogProfile;
  verdict: Verdict;
  reasons: string[];
  pavement: PavementEstimate;
  heat: HeatAssessment;
  winterHazards: WinterHazard[];
}

export interface HouseholdSafetyResult {
  verdict: Verdict;
  results: DogSafetyResult[];
  worstHeatLevel: HeatLevel;
  allWinterHazards: WinterHazard[];
}

export interface WalkWindow {
  startTime: string;
  endTime: string;
  score: number;
  verdict: Verdict;
  label: string;
  reason: string;
}
