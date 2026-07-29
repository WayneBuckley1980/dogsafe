import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DehydrationTriageStep } from '@/src/services/emergencyAdvice';

interface EmergencyDehydrationModuleProps {
  steps: DehydrationTriageStep[];
  onFlagsChange?: (hasActiveFlags: boolean) => void;
}

export function EmergencyDehydrationModule({ steps, onFlagsChange }: EmergencyDehydrationModuleProps) {
  const { t } = useTranslation();
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

  function toggleFlag(id: string) {
    setFlagged((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      onFlagsChange?.(Object.values(next).some(Boolean));
      return next;
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('emergency.dehydration.triageHeading')}</Text>
      {steps.map((step, index) => (
        <Pressable
          key={step.id}
          style={[styles.stepRow, flagged[step.id] && styles.stepRowFlagged]}
          onPress={() => toggleFlag(step.id)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!flagged[step.id] }}
        >
          <View style={[styles.checkbox, flagged[step.id] && styles.checkboxChecked]}>
            {flagged[step.id] ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.stepNumber}>
              {t('emergency.dehydration.step', { number: index + 1 })}: {step.step}
            </Text>
            <Text style={styles.stepHow}>{step.howTo}</Text>
            <Text style={styles.stepFlag}>
              {t('emergency.dehydration.flagIf')} {step.flagIf}
            </Text>
          </View>
        </Pressable>
      ))}
      <Text style={styles.hint}>{t('emergency.dehydration.tapHint')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  heading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  stepRowFlagged: {
    borderColor: '#FF6F00',
    backgroundColor: 'rgba(255,111,0,0.25)',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#FF6F00',
    borderColor: '#FF6F00',
  },
  checkmark: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  stepContent: {
    flex: 1,
  },
  stepNumber: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
    marginBottom: 4,
  },
  stepHow: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 4,
  },
  stepFlag: {
    color: '#FFE0B2',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontStyle: 'italic',
  },
});
