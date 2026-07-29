import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CprBodyTypeGuide } from '@/src/services/emergencyAdvice';

interface EmergencyCprModuleProps {
  bodyTypes: CprBodyTypeGuide[];
}

export function EmergencyCprModule({ bodyTypes }: EmergencyCprModuleProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState(bodyTypes[0]?.id ?? '');

  const active = bodyTypes.find((guide) => guide.id === activeId) ?? bodyTypes[0];
  const cycleSteps = t('emergency.cpr.cycleSteps', { returnObjects: true }) as string[];

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t('emergency.cpr.bodyTypeGuide')}</Text>
      <View style={styles.tabs}>
        {bodyTypes.map((guide) => (
          <Pressable
            key={guide.id}
            style={[styles.tab, activeId === guide.id && styles.tabActive]}
            onPress={() => setActiveId(guide.id)}
          >
            <Text style={[styles.tabText, activeId === guide.id && styles.tabTextActive]} numberOfLines={2}>
              {guide.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {active ? (
        <View style={styles.guidePanel}>
          <Text style={styles.guideLabel}>{t('emergency.cpr.position')}</Text>
          <Text style={styles.guideText}>{active.positioning}</Text>
          <Text style={styles.guideLabel}>{t('emergency.cpr.compressions')}</Text>
          <Text style={styles.guideText}>{active.compressionTechnique}</Text>
        </View>
      ) : null}
      <View style={styles.cycleBox}>
        <Text style={styles.cycleTitle}>{t('emergency.cpr.cycle')}</Text>
        {Array.isArray(cycleSteps)
          ? cycleSteps.map((step) => (
              <Text key={step} style={styles.cycleStep}>
                {step}
              </Text>
            ))
          : null}
      </View>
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
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tab: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: '47%',
    flexGrow: 1,
  },
  tabActive: {
    backgroundColor: '#fff',
  },
  tabText: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
    fontSize: 11,
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#C62828',
  },
  guidePanel: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  guideLabel: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 12,
    marginBottom: 2,
    marginTop: 6,
  },
  guideText: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 18,
  },
  cycleBox: {
    backgroundColor: '#B71C1C',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  cycleTitle: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    marginBottom: 6,
  },
  cycleStep: {
    color: '#fff',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
});
