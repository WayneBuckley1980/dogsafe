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

/** Push latest safety data to the iOS home screen widget (requires native build). */
export async function syncSafetyWidget(input: SafetyWidgetInput): Promise<void> {
  if (Platform.OS !== 'ios') return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const SafetyStatusWidget = require('@/src/widgets/SafetyStatusWidget').default;
    SafetyStatusWidget.updateSnapshot({
      verdict: input.verdict,
      verdictLabel: verdictLabel(input.verdict),
      temperature: formatTemperature(input.temperature, input.temperatureUnit),
      locationName: input.locationName ?? 'Your area',
    });
  } catch {
    // expo-widgets unavailable until a dev/production build includes the extension.
  }
}
