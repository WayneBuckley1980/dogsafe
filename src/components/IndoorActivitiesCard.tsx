import { StyleSheet, Text, View } from 'react-native';
import type { HeatLevel, WinterHazard } from '@/src/types/safety';
import { getAlternativeActivities } from '@/src/services/safetyAdvice';
import { IndoorActivitiesSection } from '@/src/components/IndoorActivitiesSection';

interface IndoorActivitiesCardProps {
  airTemp: number;
  feelsLike: number;
  worstHeatLevel: HeatLevel;
  winterHazards: WinterHazard[];
}

export function IndoorActivitiesCard({
  airTemp,
  feelsLike,
  worstHeatLevel,
  winterHazards,
}: IndoorActivitiesCardProps) {
  const { title, body, activities } = getAlternativeActivities(
    airTemp,
    feelsLike,
    worstHeatLevel,
    winterHazards,
  );

  if (activities.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>🏠 {title}</Text>
      <IndoorActivitiesSection activities={activities} intro={body} />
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0D47A1',
    marginBottom: 12,
  },
});
