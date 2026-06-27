import breedsData from '@/assets/data/breeds.json';
import type { Breed, BreedTraits, DogAgeGroup, DogProfile, DogSize, DogTraits } from '@/src/types/dog';

export const BREEDS: Breed[] = breedsData as Breed[];

export function getBreedById(id: string): Breed | undefined {
  return BREEDS.find((breed) => breed.id === id);
}

export function searchBreeds(query: string): Breed[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return BREEDS;
  return BREEDS.filter((breed) => breed.name.toLowerCase().includes(normalized));
}

export function resolveDogTraits(dog: DogProfile): DogTraits {
  const breed = getBreedById(dog.breedId);
  const baseTraits: BreedTraits = breed?.traits ?? {
    brachycephalic: false,
    doubleCoat: false,
    thinCoat: false,
  };

  return {
    brachycephalic: dog.traitOverrides?.brachycephalic ?? baseTraits.brachycephalic,
    doubleCoat: dog.traitOverrides?.doubleCoat ?? baseTraits.doubleCoat,
    thinCoat: dog.traitOverrides?.thinCoat ?? baseTraits.thinCoat,
    size: dog.size,
    ageGroup: dog.ageGroup,
  };
}

export function getHeatThresholdAdjustment(traits: DogTraits, humidity: number): number {
  let adjustment = 0;
  if (traits.brachycephalic) adjustment += 3;
  if (traits.ageGroup === 'puppy' || traits.ageGroup === 'senior') adjustment += 2;
  if (traits.doubleCoat && humidity >= 60) adjustment += 2;
  if (traits.size === 'small') adjustment += 1;
  return adjustment;
}

export function getPavementThresholdAdjustment(traits: DogTraits): number {
  let adjustment = 0;
  if (traits.brachycephalic) adjustment += 2;
  if (traits.ageGroup === 'puppy' || traits.ageGroup === 'senior') adjustment += 3;
  if (traits.size === 'small') adjustment += 1;
  return adjustment;
}

export function getColdThresholdAdjustment(traits: DogTraits): number {
  let adjustment = 0;
  if (traits.thinCoat) adjustment += 3;
  if (traits.ageGroup === 'puppy' || traits.ageGroup === 'senior') adjustment += 2;
  if (traits.size === 'small') adjustment += 2;
  if (traits.doubleCoat) adjustment -= 2;
  return adjustment;
}

export function getDogDisplayBreed(dog: DogProfile): string {
  if (dog.breedId === 'mixed' && dog.customBreedName) {
    return dog.customBreedName;
  }
  return getBreedById(dog.breedId)?.name ?? 'Unknown breed';
}

export function formatAgeGroup(ageGroup: DogAgeGroup): string {
  switch (ageGroup) {
    case 'puppy':
      return 'Puppy (<1 yr)';
    case 'senior':
      return 'Senior (7+ yrs)';
    default:
      return 'Adult';
  }
}

export function formatSize(size: DogSize): string {
  return size.charAt(0).toUpperCase() + size.slice(1);
}
