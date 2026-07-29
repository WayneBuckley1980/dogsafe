import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { DogAgeGroup, DogProfile, DogSize } from '@/src/types/dog';
import { pickDogPhoto, type DogPhotoChange } from '@/src/services/dogPhoto';
import { BREEDS, formatAgeGroup, formatSize, getBreedById, searchBreeds } from '@/src/utils/breeds';

export type DogFormData = Omit<DogProfile, 'id' | 'createdAt' | 'updatedAt' | 'photoUri'>;

interface DogFormProps {
  initial?: DogProfile | null;
  onSubmit: (data: DogFormData, photoChange?: DogPhotoChange) => Promise<void>;
  onDelete?: () => Promise<void>;
}

const SIZES: DogSize[] = ['small', 'medium', 'large'];
const AGES: DogAgeGroup[] = ['puppy', 'adult', 'senior'];

export function DogForm({ initial, onSubmit, onDelete }: DogFormProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initial?.name ?? '');
  const [breedQuery, setBreedQuery] = useState('');
  const [breedId, setBreedId] = useState(initial?.breedId ?? 'mixed');
  const [size, setSize] = useState<DogSize>(initial?.size ?? 'medium');
  const [ageGroup, setAgeGroup] = useState<DogAgeGroup>(initial?.ageGroup ?? 'adult');
  const [brachycephalic, setBrachycephalic] = useState(initial?.traitOverrides?.brachycephalic ?? false);
  const [doubleCoat, setDoubleCoat] = useState(initial?.traitOverrides?.doubleCoat ?? false);
  const [thinCoat, setThinCoat] = useState(initial?.traitOverrides?.thinCoat ?? false);
  const [previewUri, setPreviewUri] = useState<string | null>(initial?.photoUri ?? null);
  const [savedPhotoUri] = useState(initial?.photoUri);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pickingPhoto, setPickingPhoto] = useState(false);

  const filteredBreeds = useMemo(() => searchBreeds(breedQuery), [breedQuery]);
  const selectedBreed = BREEDS.find((breed) => breed.id === breedId);
  const isMixed = breedId === 'mixed';

  useEffect(() => {
    if (initial?.breedId) {
      const breed = getBreedById(initial.breedId);
      if (breed) setBreedQuery(breed.name);
    }
  }, [initial?.breedId]);

  useEffect(() => {
    if (selectedBreed && !isMixed) {
      setBrachycephalic(selectedBreed.traits.brachycephalic);
      setDoubleCoat(selectedBreed.traits.doubleCoat);
      setThinCoat(selectedBreed.traits.thinCoat);
    }
  }, [selectedBreed, isMixed]);

  async function handlePickPhoto() {
    setPickingPhoto(true);
    try {
      const uri = await pickDogPhoto();
      if (uri) {
        setPreviewUri(uri);
        setPhotoRemoved(false);
      }
    } finally {
      setPickingPhoto(false);
    }
  }

  function handleRemovePhoto() {
    setPreviewUri(null);
    setPhotoRemoved(true);
  }

  function getPhotoChange(): DogPhotoChange | undefined {
    if (photoRemoved && savedPhotoUri) {
      return { action: 'remove' };
    }
    if (previewUri && previewUri !== savedPhotoUri) {
      return { action: 'set', sourceUri: previewUri };
    }
    return undefined;
  }

  async function handleSubmit() {
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit(
        {
          name: name.trim(),
          breedId,
          size,
          ageGroup,
          traitOverrides: isMixed
            ? { brachycephalic, doubleCoat, thinCoat }
            : undefined,
        },
        getPhotoChange(),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={styles.label}>{t('dogs.form.photo')}</Text>
        <View style={styles.photoSection}>
          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.photo} accessibilityLabel="Dog photo" />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>🐕</Text>
            </View>
          )}
          <View style={styles.photoActions}>
            <Pressable
              style={styles.photoButton}
              onPress={handlePickPhoto}
              disabled={pickingPhoto || submitting || deleting}
            >
              <Text style={styles.photoButtonText}>
                {previewUri ? t('dogs.form.changePhoto') : t('dogs.form.addPhoto')}
              </Text>
            </Pressable>
            {previewUri && (
              <Pressable onPress={handleRemovePhoto} disabled={submitting || deleting}>
                <Text style={styles.removePhotoText}>{t('dogs.form.removePhoto')}</Text>
              </Pressable>
            )}
          </View>
        </View>

        <Text style={styles.label}>{t('dogs.form.name')}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder={t('dogs.form.namePlaceholder')} />

        <Text style={styles.label}>{t('dogs.form.breed')}</Text>
        <TextInput
          style={styles.input}
          value={breedQuery}
          onChangeText={setBreedQuery}
          placeholder={t('dogs.form.breedPlaceholder')}
          autoCorrect={false}
          autoCapitalize="words"
        />
        <View style={styles.chipWrap}>
          {filteredBreeds.slice(0, 12).map((breed) => (
            <Pressable
              key={breed.id}
              style={[styles.chip, breedId === breed.id && styles.chipSelected]}
              onPress={() => {
                setBreedId(breed.id);
                setBreedQuery(breed.name);
              }}
            >
              <Text style={[styles.chipText, breedId === breed.id && styles.chipTextSelected]}>
                {breed.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {selectedBreed && !isMixed ? (
          <View style={styles.traitPreview}>
            <Text style={styles.traitTitle}>{t('dogs.form.breedTraits')}</Text>
            <Text style={styles.traitItem}>
              {t('dogs.form.flatFace')}: {selectedBreed.traits.brachycephalic ? t('common.yes') : t('common.no')}
            </Text>
            <Text style={styles.traitItem}>
              {t('dogs.form.doubleCoat')}: {selectedBreed.traits.doubleCoat ? t('common.yes') : t('common.no')}
            </Text>
            <Text style={styles.traitItem}>
              {t('dogs.form.thinCoat')}: {selectedBreed.traits.thinCoat ? t('common.yes') : t('common.no')}
            </Text>
          </View>
        ) : null}

        {isMixed ? (
          <View style={styles.traitPreview}>
            <Text style={styles.traitTitle}>{t('dogs.form.customTraits')}</Text>
            <View style={styles.switchRow}>
              <Text>{t('dogs.form.brachycephalic')}</Text>
              <Switch value={brachycephalic} onValueChange={setBrachycephalic} />
            </View>
            <View style={styles.switchRow}>
              <Text>{t('dogs.form.doubleCoatTrait')}</Text>
              <Switch value={doubleCoat} onValueChange={setDoubleCoat} />
            </View>
            <View style={styles.switchRow}>
              <Text>{t('dogs.form.thinCoatTrait')}</Text>
              <Switch value={thinCoat} onValueChange={setThinCoat} />
            </View>
          </View>
        ) : null}

        <Text style={styles.label}>{t('dogs.form.size')}</Text>
        <View style={styles.row}>
          {SIZES.map((option) => (
            <Pressable
              key={option}
              style={[styles.option, size === option && styles.optionSelected]}
              onPress={() => setSize(option)}
            >
              <Text style={[styles.optionText, size === option && styles.optionTextSelected]}>
                {formatSize(option)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>{t('dogs.form.age')}</Text>
        <View style={styles.row}>
          {AGES.map((option) => (
            <Pressable
              key={option}
              style={[styles.option, ageGroup === option && styles.optionSelected]}
              onPress={() => setAgeGroup(option)}
            >
              <Text style={[styles.optionText, ageGroup === option && styles.optionTextSelected]}>
                {formatAgeGroup(option)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[styles.submit, submitting && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={submitting || deleting || !name.trim()}
        >
          <Text style={styles.submitText}>
            {initial ? t('dogs.form.saveChanges') : t('dogs.form.addDogSubmit')}
          </Text>
        </Pressable>

        {initial && onDelete ? (
          <Pressable
            style={[styles.deleteButton, deleting && styles.submitDisabled]}
            onPress={async () => {
              setDeleting(true);
              try {
                await onDelete();
              } finally {
                setDeleting(false);
              }
            }}
            disabled={submitting || deleting}
          >
            <Text style={styles.deleteButtonText}>{t('dogs.form.deleteDog')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 12,
    color: '#333',
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E3F2FD',
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPlaceholderText: {
    fontSize: 40,
  },
  photoActions: {
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  photoButton: {
    backgroundColor: '#1565C0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  photoButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  removePhotoText: {
    color: '#C62828',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#fff',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    marginBottom: 8,
    minHeight: 72,
  },
  chip: {
    backgroundColor: '#eee',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: '#1565C0',
  },
  chipText: {
    color: '#333',
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  traitPreview: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },
  traitTitle: {
    fontWeight: '700',
    marginBottom: 6,
  },
  traitItem: {
    color: '#555',
    marginBottom: 2,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  optionSelected: {
    backgroundColor: '#1565C0',
    borderColor: '#1565C0',
  },
  optionText: {
    textTransform: 'capitalize',
    color: '#333',
  },
  optionTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  submit: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#C62828',
  },
  deleteButtonText: {
    color: '#C62828',
    fontWeight: '800',
    fontSize: 16,
  },
});
