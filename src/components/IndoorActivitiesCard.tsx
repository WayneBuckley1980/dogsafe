import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/src/context/AppContext';
import type { HeatLevel, WinterHazard } from '@/src/types/safety';
import { getAlternativeActivities } from '@/src/services/safetyAdvice';
import { IndoorActivitiesSection } from '@/src/components/IndoorActivitiesSection';

interface IndoorActivitiesCardProps {
  airTemp: number;
  feelsLike: number;
  worstHeatLevel: HeatLevel;
  winterHazards: WinterHazard[];
  onExpand?: () => void;
}

export function IndoorActivitiesCard({
  airTemp,
  feelsLike,
  worstHeatLevel,
  winterHazards,
  onExpand,
}: IndoorActivitiesCardProps) {
  const { t } = useTranslation();
  const { logActivity } = useApp();
  const [expanded, setExpanded] = useState(false);
  const { title, body, activities } = getAlternativeActivities(
    airTemp,
    feelsLike,
    worstHeatLevel,
    winterHazards,
  );

  if (!activities || activities.length === 0) return null;

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.header}
        onPress={() => {
          setExpanded((value) => {
            const next = !value;
            if (next) onExpand?.();
            return next;
          });
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={t('indoorActivities.cardAccessibility', {
          title,
          summary: expanded ? t('common.collapse') : t('common.expand'),
        })}
      >
        <Text style={styles.cardTitle}>🏠 {title}</Text>
        <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
      </Pressable>

      {expanded ? (
        <IndoorActivitiesSection
          activities={activities}
          intro={body}
          onLogActivity={(activityTitle: string) => void logActivity(activityTitle)}
        />
      ) : (
        <Text style={styles.collapsedHint}>
          {t('indoorActivities.collapsedHint', { count: activities.length })}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D47A1',
    flex: 1,
  },
  chevron: {
    fontSize: 22,
    color: '#1565C0',
    fontWeight: '600',
  },
  collapsedHint: {
    marginTop: 8,
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
});
