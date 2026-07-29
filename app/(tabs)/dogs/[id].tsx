import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DogForm, type DogFormData } from '@/src/components/DogForm';
import { createDogProfile, deleteDogProfile, getDogProfile, updateDogProfile } from '@/src/storage/dogProfiles';
import { applyDogPhotoChange, type DogPhotoChange } from '@/src/services/dogPhoto';
import { useApp } from '@/src/context/AppContext';
import { confirmDogRemoval } from '@/src/utils/confirmDogRemoval';
import type { DogProfile } from '@/src/types/dog';

export default function DogEditScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { refreshDogs } = useApp();
  const [dog, setDog] = useState<DogProfile | null>(null);
  const isNew = id === 'new';

  useEffect(() => {
    if (!isNew && id) {
      getDogProfile(id).then(setDog);
    }
  }, [id, isNew]);

  async function handleSubmit(data: DogFormData, photoChange?: DogPhotoChange) {
    if (isNew) {
      const profile = await createDogProfile(data);
      if (photoChange) {
        const photoUri = await applyDogPhotoChange(profile.id, undefined, photoChange);
        await updateDogProfile(profile.id, {
          photoUri: photoChange.action === 'remove' ? null : photoUri ?? null,
        });
      }
    } else if (id) {
      const existing = await getDogProfile(id);
      await updateDogProfile(id, data);
      if (photoChange) {
        const photoUri = await applyDogPhotoChange(id, existing?.photoUri, photoChange);
        await updateDogProfile(id, {
          photoUri: photoChange.action === 'remove' ? null : photoUri ?? null,
        });
      }
    }
    await refreshDogs();
    router.back();
  }

  async function handleDelete() {
    if (isNew || !id || !dog) return;

    const confirmed = await confirmDogRemoval(dog.name);
    if (!confirmed) return;

    const removed = await deleteDogProfile(id);
    if (!removed) {
      Alert.alert(t('dogs.removeFailedTitle'), t('dogs.removeFailedMessage'));
      return;
    }
    await refreshDogs();
    router.back();
  }

  if (!isNew && !dog) {
    return null;
  }

  return (
    <DogForm
      initial={dog}
      onSubmit={handleSubmit}
      onDelete={isNew ? undefined : handleDelete}
    />
  );
}
