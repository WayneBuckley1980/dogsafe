import { Platform } from 'react-native';
import { verdictLabel } from '@/src/services/safetyEngine';
import { formatTemperature } from '@/src/utils/temperature';
import type { TemperatureUnit } from '@/src/types/dog';
import type { Verdict } from '@/src/types/safety';

interface SafetyWidgetInput {
  verdict: Verdict;
  temperature: number;
  temperatureUnit: TemperatureUnit;
  locationName?: string;
  timezone?: string;
}

export interface SafetyWidgetSnapshot {
  verdict: string;
  verdictLabel: string;
  temperature: string;
  locationName: string;
}

function getWidget() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@/src/widgets/SafetyStatusWidget').default as {
    updateSnapshot: (props: SafetyWidgetSnapshot) => void;
    reload: () => void;
  };
}

function toSnapshot(input: SafetyWidgetInput): SafetyWidgetSnapshot {
  return {
    verdict: input.verdict,
    verdictLabel: verdictLabel(input.verdict),
    temperature: formatTemperature(input.temperature, input.temperatureUnit),
    locationName: input.locationName ?? 'Your area',
  };
}

/** Placeholder shown until weather/safety data is available. */
export function syncSafetyWidgetPlaceholder(message = 'Open DogSafe to refresh'): void {
  if (Platform.OS !== 'ios') return;

  try {
    const widget = getWidget();
    widget.updateSnapshot({
      verdict: 'caution',
      verdictLabel: 'DogSafe',
      temperature: '—',
      locationName: message,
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
    const widget = getWidget();
    widget.updateSnapshot(toSnapshot(input));
    widget.reload();
  } catch {
    // expo-widgets unavailable until a dev/production build includes the extension.
  }
}
