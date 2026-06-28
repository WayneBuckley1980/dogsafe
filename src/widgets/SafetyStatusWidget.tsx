import { Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type SafetyStatusWidgetProps = {
  verdict: string;
  verdictLabel: string;
  temperature: string;
  locationName: string;
};

function verdictColor(verdict: string): string {
  if (verdict === 'safe') return '#2E7D32';
  if (verdict === 'caution') return '#F9A825';
  return '#C62828';
}

const SafetyStatusWidget = (props: SafetyStatusWidgetProps, _environment: WidgetEnvironment) => {
  'widget';
  return (
    <VStack>
      <Text modifiers={[font({ weight: 'bold', size: 16 }), foregroundStyle(verdictColor(props.verdict))]}>
        {props.verdictLabel}
      </Text>
      <Text modifiers={[font({ size: 14 }), foregroundStyle('#444444')]}>{props.temperature}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle('#666666')]}>{props.locationName}</Text>
    </VStack>
  );
};

export default createWidget('SafetyStatusWidget', SafetyStatusWidget);
