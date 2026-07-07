import { StyleSheet, Text, View } from 'react-native';
import type { WalkWeatherAlert } from '@/src/services/walkWeatherAlerts';

interface WalkWeatherAlertsBannerProps {
  alerts: WalkWeatherAlert[];
}

export function WalkWeatherAlertsBanner({ alerts }: WalkWeatherAlertsBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {alerts.map((alert) => (
        <View
          key={alert.type}
          style={[
            styles.card,
            alert.severity === 'unsafe' ? styles.cardUnsafe : styles.cardCaution,
          ]}
        >
          <Text style={styles.title}>{alert.message}</Text>
          <Text style={styles.tip}>{alert.tip}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  cardCaution: {
    backgroundColor: '#FFF8E1',
    borderColor: '#FFE082',
  },
  cardUnsafe: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FFCDD2',
  },
  title: {
    fontWeight: '800',
    fontSize: 15,
    color: '#1a1a1a',
    marginBottom: 4,
  },
  tip: {
    fontSize: 14,
    lineHeight: 20,
    color: '#444',
  },
});
