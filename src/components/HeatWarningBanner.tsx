import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { HeatLevel } from '@/src/types/safety';
import {
  CAR_WARNING,
  HEATSTROKE_ACTIONS,
  HEATSTROKE_SIGNS,
} from '@/src/services/heatWarnings';
import { CAUTION_WALK_TIPS, PAVEMENT_ESTIMATE_EXPLANATION } from '@/src/services/safetyAdvice';
import { getIndoorActivitiesForConditions } from '@/src/services/indoorActivities';
import { IndoorActivitiesSection } from '@/src/components/IndoorActivitiesSection';
import { heatLevelColor, heatLevelLabel } from '@/src/services/safetyEngine';
import { formatTemperature } from '@/src/utils/temperature';
import type { TemperatureUnit } from '@/src/types/dog';

interface HeatWarningBannerProps {
  level: HeatLevel;
  message: string;
  airTemp: number;
  feelsLike: number;
  showCarWarning: boolean;
  showHeatstrokePanel: boolean;
  temperatureUnit: TemperatureUnit;
}

export function HeatWarningBanner({
  level,
  message,
  airTemp,
  feelsLike,
  showCarWarning,
  showHeatstrokePanel,
  temperatureUnit,
}: HeatWarningBannerProps) {
  const [open, setOpen] = useState(false);

  if (level === 'none' && !showCarWarning) return null;

  const color = level === 'none' ? '#FB8C00' : heatLevelColor(level);
  const label = level === 'none' ? 'Car Safety Reminder' : heatLevelLabel(level);

  return (
    <>
      <Pressable
        style={[styles.banner, { backgroundColor: color }]}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}. Tap for details.`}
      >
        <Text style={styles.title}>{label}</Text>
        <Text style={styles.message}>{message}</Text>
        <Text style={styles.stats}>
          Air {formatTemperature(airTemp, temperatureUnit)} · Feels like{' '}
          {formatTemperature(feelsLike, temperatureUnit)}
        </Text>
        {showCarWarning && <Text style={styles.carWarning}>⚠ {CAR_WARNING}</Text>}
        <Text style={styles.tapHint}>Tap for heat safety details</Text>
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>{label}</Text>
              <Text style={styles.modalBody}>{message}</Text>

              {showHeatstrokePanel && (
                <>
                  <Text style={styles.sectionTitle}>Heatstroke signs</Text>
                  {HEATSTROKE_SIGNS.map((sign) => (
                    <Text key={sign} style={styles.listItem}>
                      • {sign}
                    </Text>
                  ))}

                  <Text style={styles.sectionTitle}>What to do</Text>
                  {HEATSTROKE_ACTIONS.map((action) => (
                    <Text key={action} style={styles.listItem}>
                      • {action}
                    </Text>
                  ))}
                </>
              )}

              {(level === 'watch' || level === 'warning') && (
                <>
                  <Text style={styles.sectionTitle}>What you should do</Text>
                  {CAUTION_WALK_TIPS.map((tip) => (
                    <Text key={tip} style={styles.listItem}>
                      • {tip}
                    </Text>
                  ))}
                </>
              )}

              {level === 'watch' && (
                <>
                  <Text style={styles.sectionTitle}>Indoor activities if you skip the walk</Text>
                  <IndoorActivitiesSection
                    activities={getIndoorActivitiesForConditions(true, false).slice(0, 6)}
                    intro="Tap an activity for a step-by-step guide you can do at home."
                  />
                </>
              )}

              {showCarWarning && (
                <>
                  <Text style={styles.sectionTitle}>Parked car warning</Text>
                  <Text style={styles.modalBody}>{CAR_WARNING}</Text>
                </>
              )}

              {(level === 'warning' || level === 'danger') && (
                <>
                  <Text style={styles.sectionTitle}>Indoor activities instead of a walk</Text>
                  <IndoorActivitiesSection
                    activities={getIndoorActivitiesForConditions(true, false)}
                    intro="When it is too hot for safe walking, tap an activity below for ideas and instructions."
                  />

                  <Text style={styles.sectionTitle}>How we estimate surface temperature</Text>
                  <Text style={styles.modalBody}>{PAVEMENT_ESTIMATE_EXPLANATION}</Text>
                </>
              )}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={() => setOpen(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  message: {
    color: '#fff',
    marginTop: 6,
    lineHeight: 20,
  },
  stats: {
    color: '#fff',
    marginTop: 8,
    fontWeight: '600',
  },
  carWarning: {
    color: '#fff',
    marginTop: 8,
    lineHeight: 18,
    fontSize: 13,
  },
  tapHint: {
    color: '#fff',
    opacity: 0.85,
    marginTop: 8,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  modalBody: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
  },
  listItem: {
    fontSize: 14,
    lineHeight: 20,
    color: '#444',
    marginBottom: 4,
  },
  closeButton: {
    backgroundColor: '#1565C0',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
