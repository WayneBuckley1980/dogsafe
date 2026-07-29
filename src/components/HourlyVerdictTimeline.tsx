import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import type { HourlyVerdictSlot } from '@/src/services/walkWindows';
import { formatTime } from '@/src/services/weather';
import { verdictColor } from '@/src/services/safetyEngine';

interface HourlyVerdictTimelineProps {
  slots: HourlyVerdictSlot[];
  timezone?: string;
  hour12?: boolean;
}

export function HourlyVerdictTimeline({ slots, timezone, hour12 = false }: HourlyVerdictTimelineProps) {
  const { t } = useTranslation();

  if (slots.length === 0) return null;
  const timeOptions = { hour12 };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('walkWindows.hourlyTitle')}</Text>
      <Text style={styles.subtitle}>{t('walkWindows.hourlySubtitle')}</Text>
      <View style={styles.grid}>
        {slots.map((slot) => (
          <View
            key={slot.time}
            style={[styles.block, { backgroundColor: verdictColor(slot.verdict) }]}
            accessibilityLabel={`${formatTime(slot.time, timezone, timeOptions)}: ${slot.verdict}`}
          >
            <Text style={styles.hour}>{formatTime(slot.time, timezone, timeOptions)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  block: {
    width: 52,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hour: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
