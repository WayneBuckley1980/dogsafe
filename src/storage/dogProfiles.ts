import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DogProfile } from '@/src/types/dog';
import { deleteDogPhotoFile } from '@/src/services/dogPhoto';

const STORAGE_KEY = '@dogsafe/dog_profiles';

function generateId(): string {
  return `dog_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function getDogProfiles(): Promise<DogProfile[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as DogProfile[];
  } catch {
    return [];
  }
}

export async function saveDogProfiles(profiles: DogProfile[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

export async function getDogProfile(id: string): Promise<DogProfile | null> {
  const profiles = await getDogProfiles();
  return profiles.find((profile) => profile.id === id) ?? null;
}

export async function createDogProfile(
  data: Omit<DogProfile, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<DogProfile> {
  const now = new Date().toISOString();
  const profile: DogProfile = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  const profiles = await getDogProfiles();
  profiles.push(profile);
  await saveDogProfiles(profiles);
  return profile;
}

export type UpdateDogProfileInput = Partial<Omit<DogProfile, 'id' | 'createdAt' | 'photoUri'>> & {
  photoUri?: string | null;
};

export async function updateDogProfile(
  id: string,
  data: UpdateDogProfileInput,
): Promise<DogProfile | null> {
  const profiles = await getDogProfiles();
  const index = profiles.findIndex((profile) => profile.id === id);
  if (index === -1) return null;

  const { photoUri, ...rest } = data;
  const updated: DogProfile = {
    ...profiles[index],
    ...rest,
    id,
    updatedAt: new Date().toISOString(),
  };

  if (photoUri === null) {
    delete updated.photoUri;
  } else if (photoUri !== undefined) {
    updated.photoUri = photoUri;
  }
  profiles[index] = updated;
  await saveDogProfiles(profiles);
  return updated;
}

export async function deleteDogProfile(id: string): Promise<boolean> {
  const profiles = await getDogProfiles();
  const profile = profiles.find((item) => item.id === id);
  const filtered = profiles.filter((item) => item.id !== id);
  if (filtered.length === profiles.length) return false;
  await saveDogProfiles(filtered);
  await deleteDogPhotoFile(profile?.photoUri);
  return true;
}
