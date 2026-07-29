import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { getIntlLocale } from '@/src/i18n/locale';
import { tr } from '@/src/i18n/translate';
import { verdictLabel } from '@/src/services/safetyEngine';
import { formatTemperature } from '@/src/utils/temperature';
import type { DogProfile, TemperatureUnit } from '@/src/types/dog';
import type { Verdict, WalkWindow } from '@/src/types/safety';

interface SafetyWidgetInput {
  verdict: Verdict;
  temperature: number;
  temperatureUnit: TemperatureUnit;
  locationName?: string;
  timezone?: string;
  walkWindow?: WalkWindow | null;
  primaryDog?: DogProfile | null;
  hour12?: boolean;
}

export interface SafetyWidgetSnapshot {
  verdict: string;
  verdictLabel: string;
  temperature: string;
  locationName: string;
  walkTimeLabel: string;
  dogPhotoPath: string;
  dogName: string;
}

const WIDGET_DOG_PHOTO = 'widget-dog.jpg';

function getWidget() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@/src/widgets/SafetyStatusWidget').default as {
    updateSnapshot: (props: SafetyWidgetSnapshot) => void;
    reload: () => void;
  };
}

function formatWalkWindowLabel(window: WalkWindow | null | undefined): string {
  if (!window) return tr('widget.checkWalkTimes');
  return window.label || tr('widget.walkWindowAvailable');
}

function joinWidgetPath(directory: string, filename: string): string {
  const base = directory.endsWith('/') ? directory : `${directory}/`;
  return `${base}${filename}`;
}

async function copyDogPhotoForWidget(photoUri?: string): Promise<string> {
  if (Platform.OS !== 'ios' || !photoUri?.trim()) return '';

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { widgetsDirectory } = require('expo-widgets') as { widgetsDirectory: string | null };
    if (!widgetsDirectory) return '';

    const sourceUri = photoUri.startsWith('file://') ? photoUri : photoUri;
    const sourceInfo = await FileSystem.getInfoAsync(sourceUri);
    if (!sourceInfo.exists) return '';

    const dest = joinWidgetPath(widgetsDirectory, WIDGET_DOG_PHOTO);
    await FileSystem.deleteAsync(dest, { idempotent: true });
    await FileSystem.copyAsync({ from: sourceUri, to: dest });

    const destInfo = await FileSystem.getInfoAsync(dest);
    if (!destInfo.exists) return '';

    return destInfo.uri ?? dest;
  } catch {
    return '';
  }
}

function toSnapshot(input: SafetyWidgetInput, dogPhotoPath: string): SafetyWidgetSnapshot {
  return {
    verdict: input.verdict,
    verdictLabel: verdictLabel(input.verdict),
    temperature: formatTemperature(input.temperature, input.temperatureUnit),
    locationName: input.locationName ?? tr('widget.yourArea'),
    walkTimeLabel: formatWalkWindowLabel(input.walkWindow),
    dogPhotoPath,
    dogName: input.primaryDog?.name ?? '',
  };
}

/** Placeholder shown until weather/safety data is available. */
export function syncSafetyWidgetPlaceholder(message?: string): void {
  if (Platform.OS !== 'ios') return;

  try {
    const widget = getWidget();
    widget.updateSnapshot({
      verdict: 'caution',
      verdictLabel: tr('home.title'),
      temperature: '—',
      locationName: message ?? tr('widget.openToRefresh'),
      walkTimeLabel: tr('widget.loadingWeather'),
      dogPhotoPath: '',
      dogName: '',
    });
    widget.reload();
  } catch {
    // expo-widgets unavailable until a dev/production build includes the extension.
  }
}

/** Push latest safety data to the iOS home screen widget (requires native build). */
export async function syncSafetyWidget(input: SafetyWidgetInput): Promise<void> {
  if (Platform.OS !== 'ios') return;

  try {
    const dogPhotoPath = await copyDogPhotoForWidget(input.primaryDog?.photoUri);
    const widget = getWidget();
    widget.updateSnapshot(toSnapshot(input, dogPhotoPath));
    widget.reload();
  } catch {
    // expo-widgets unavailable until a dev/production build includes the extension.
  }
}
