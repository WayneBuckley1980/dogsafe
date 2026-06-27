import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WinterHazard } from '@/src/types/safety';
import { AdviceModal } from '@/src/components/AdviceModal';
import { getHazardAdvice } from '@/src/services/safetyAdvice';

interface HazardBannerProps {
  hazards: WinterHazard[];
}

export function HazardBanner({ hazards }: HazardBannerProps) {
  const [selected, setSelected] = useState<WinterHazard | null>(null);

  if (hazards.length === 0) return null;

  const unique = hazards.filter(
    (hazard, index, array) => array.findIndex((item) => item.message === hazard.message) === index,
  );

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.title}>Winter Hazards</Text>
        {unique.map((hazard) => (
          <Pressable
            key={`${hazard.type}-${hazard.message}`}
            style={[
              styles.card,
              { borderLeftColor: hazard.severity === 'unsafe' ? '#C62828' : '#1565C0' },
            ]}
            onPress={() => setSelected(hazard)}
            accessibilityRole="button"
            accessibilityLabel={`${hazard.message}. Tap for advice.`}
          >
            <Text style={styles.message}>{hazard.message}</Text>
            <Text style={styles.tip}>{hazard.tip}</Text>
            <Text style={styles.tapHint}>Tap for full advice</Text>
          </Pressable>
        ))}
      </View>

      <AdviceModal
        visible={selected !== null}
        onClose={() => setSelected(null)}
        title="Winter hazard advice"
        subtitle={selected?.message}
        sections={selected ? getHazardAdvice(selected) : []}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  card: {
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0D47A1',
  },
  tip: {
    fontSize: 13,
    color: '#333',
    marginTop: 4,
    lineHeight: 18,
  },
  tapHint: {
    fontSize: 11,
    color: '#1565C0',
    fontWeight: '600',
    marginTop: 8,
  },
});
