import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const PHOTOS_DIR = `${FileSystem.documentDirectory ?? ''}dog-photos/`;

export async function persistDogPhoto(dogId: string, sourceUri: string): Promise<string> {
  await FileSystem.makeDirectoryAsync(PHOTOS_DIR, { intermediates: true });
  const destination = `${PHOTOS_DIR}${dogId}.jpg`;
  await FileSystem.copyAsync({ from: sourceUri, to: destination });
  return destination;
}

export async function deleteDogPhotoFile(uri?: string | null): Promise<void> {
  if (!uri) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // Ignore missing files
  }
}

export async function pickDogPhoto(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return pickDogPhotoWeb();
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const ImagePicker = require('expo-image-picker');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return null;
    }

    return result.assets[0].uri;
  } catch {
    return null;
  }
}

export async function pickDogPhotoWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(null);
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      resolve(URL.createObjectURL(file));
    };
    input.click();
  });
}

export type DogPhotoChange =
  | { action: 'set'; sourceUri: string }
  | { action: 'remove' };

export async function applyDogPhotoChange(
  dogId: string,
  existingPhotoUri: string | undefined,
  change?: DogPhotoChange,
): Promise<string | undefined> {
  if (!change) return existingPhotoUri;

  if (change.action === 'remove') {
    await deleteDogPhotoFile(existingPhotoUri);
    return undefined;
  }

  if (existingPhotoUri) {
    await deleteDogPhotoFile(existingPhotoUri);
  }

  return persistDogPhoto(dogId, change.sourceUri);
}
