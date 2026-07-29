export type DogSize = 'small' | 'medium' | 'large';
export type DogAgeGroup = 'puppy' | 'adult' | 'senior';
export type SurfaceType = 'asphalt' | 'concrete' | 'grass';

export interface BreedTraits {
  brachycephalic: boolean;
  doubleCoat: boolean;
  thinCoat: boolean;
}

export interface Breed {
  id: string;
  name: string;
  traits: BreedTraits;
}

export interface DogProfile {
  id: string;
  name: string;
  breedId: string;
  customBreedName?: string;
  size: DogSize;
  ageGroup: DogAgeGroup;
  /** Manual trait overrides for mixed/other breeds */
  traitOverrides?: Partial<BreedTraits>;
  /** Local file URI for the dog's photo (stored on device). */
  photoUri?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DogTraits extends BreedTraits {
  size: DogSize;
  ageGroup: DogAgeGroup;
}

export type TemperatureUnit = 'celsius' | 'fahrenheit';
export type TimeFormat = '12h' | '24h';

import type { AppLanguagePreference } from '@/src/i18n/languages';

export interface AppSettings {
  temperatureUnit: TemperatureUnit;
  timeFormat: TimeFormat;
  /** Surfaces to include in safety checks (one or more). */
  enabledSurfaces: SurfaceType[];
  /** @deprecated Migrated to enabledSurfaces on load. */
  defaultSurface?: SurfaceType;
  notificationsEnabled: boolean;
  heatAlertsEnabled: boolean;
  walkWindowAlertsEnabled: boolean;
  conditionChangeAlertsEnabled: boolean;
  morningSummaryEnabled: boolean;
  /** Device locale or fixed app language. */
  languagePreference: AppLanguagePreference;
  /** User's registered practice — used for quick dial in emergencies. */
  registeredVet?: RegisteredVet;
  /** Vaccination records for due-date reminders. */
  vaccinations: VaccinationRecord[];
}

export interface RegisteredVet {
  name: string;
  phone: string;
  address: string;
}

export interface VaccinationRecord {
  id: string;
  label: string;
  /** ISO date string (YYYY-MM-DD) when last given. */
  lastGivenDate: string;
  /** ISO date string (YYYY-MM-DD) when next due. */
  nextDueDate: string;
  notes?: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  temperatureUnit: 'celsius',
  timeFormat: '24h',
  enabledSurfaces: ['asphalt'],
  notificationsEnabled: true,
  heatAlertsEnabled: true,
  walkWindowAlertsEnabled: true,
  conditionChangeAlertsEnabled: true,
  morningSummaryEnabled: true,
  languagePreference: 'auto',
  vaccinations: [],
};
