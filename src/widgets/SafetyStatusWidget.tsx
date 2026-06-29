import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type SafetyStatusWidgetProps = {
  verdict: string;
  verdictLabel: string;
  temperature: string;
  locationName: string;
};

const SafetyStatusWidget = (props: SafetyStatusWidgetProps, _environment: WidgetEnvironment) => {
  'widget';

  function verdictColor(verdict: string): string {
    if (verdict === 'safe') return '#2E7D32';
    if (verdict === 'caution') return '#F9A825';
    return '#C62828';
  }

  const label = props.verdictLabel?.trim() || 'DogSafe';
  const temperature = props.temperature?.trim() || '—';
  const locationName = props.locationName?.trim() || 'Open app to refresh';

  return (
    <VStack
      modifiers={[
        frame({ maxWidth: Number.MAX_SAFE_INTEGER, maxHeight: Number.MAX_SAFE_INTEGER, alignment: 'topLeading' }),
        containerBackground('#FFFFFF', 'widget'),
        widgetURL('dogsafe://'),
      ]}
    >
      <Text modifiers={[font({ weight: 'bold', size: 16 }), foregroundStyle(verdictColor(props.verdict))]}>
        {label}
      </Text>
      <Text modifiers={[font({ size: 14 }), foregroundStyle('#333333')]}>{temperature}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle('#666666')]}>{locationName}</Text>
    </VStack>
  );
};

export default createWidget('SafetyStatusWidget', SafetyStatusWidget);
