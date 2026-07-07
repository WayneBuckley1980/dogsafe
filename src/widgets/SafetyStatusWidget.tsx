import { Image, Text, VStack, HStack, Spacer } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, frame, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type SafetyStatusWidgetProps = {
  verdict: string;
  verdictLabel: string;
  temperature: string;
  locationName: string;
  walkTimeLabel: string;
  dogPhotoPath: string;
  dogName: string;
};

const SafetyStatusWidget = (props: SafetyStatusWidgetProps, _environment: WidgetEnvironment) => {
  'widget';

  function verdictColor(verdict: string): string {
    if (verdict === 'safe') return '#2E7D32';
    if (verdict === 'caution') return '#F9A825';
    return '#C62828';
  }

  function verdictBackground(verdict: string): string {
    if (verdict === 'safe') return '#E8F5E9';
    if (verdict === 'caution') return '#FFF8E1';
    return '#FFEBEE';
  }

  const accent = verdictColor(props.verdict);
  const background = verdictBackground(props.verdict);
  const label = props.verdictLabel?.trim() || 'DogSafe';
  const temperature = props.temperature?.trim() || '—';
  const locationName = props.locationName?.trim() || 'Open app to refresh';
  const walkTime = props.walkTimeLabel?.trim() || 'Check Walk Times';
  const dogPhoto = props.dogPhotoPath?.trim() ?? '';
  const dogName = props.dogName?.trim() ?? '';

  return (
    <VStack
      modifiers={[
        frame({ maxWidth: Number.MAX_SAFE_INTEGER, maxHeight: Number.MAX_SAFE_INTEGER, alignment: 'topLeading' }),
        containerBackground(background, 'widget'),
        widgetURL('dogsafe://windows'),
      ]}
    >
      <HStack modifiers={[frame({ maxWidth: Number.MAX_SAFE_INTEGER, alignment: 'leading' })]}>
        {dogPhoto ? (
          <Image
            uiImage={dogPhoto}
            modifiers={[
              frame({ width: 30, height: 30, alignment: 'center' }),
            ]}
          />
        ) : null}
        <VStack>
          <Text modifiers={[font({ weight: 'bold', size: 16 }), foregroundStyle(accent)]}>{label}</Text>
          {dogName ? (
            <Text modifiers={[font({ size: 12 }), foregroundStyle('#555555')]}>{dogName}</Text>
          ) : null}
        </VStack>
        <Spacer />
      </HStack>
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle('#1a1a1a')]}>{walkTime}</Text>
      <Text modifiers={[font({ size: 14 }), foregroundStyle('#333333')]}>{temperature}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle('#666666')]}>{locationName}</Text>
    </VStack>
  );
};

export default createWidget('SafetyStatusWidget', SafetyStatusWidget);
