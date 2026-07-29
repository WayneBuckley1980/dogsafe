import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { DailyForecast } from '@/src/types/weather';
import type { TemperatureUnit } from '@/src/types/dog';
import { formatForecastDay } from '@/src/services/weather';
import { formatTemperature } from '@/src/utils/temperature';
import { weatherCodeEmoji, weatherCodeLabel } from '@/src/utils/weatherCodes';

interface DailyForecastCardProps {
  daily: DailyForecast;
  timezone?: string;
  temperatureUnit: TemperatureUnit;
}

export function DailyForecastCard({ daily, timezone, temperatureUnit }: DailyForecastCardProps) {
  const { t } = useTranslation();
  if (daily.days.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('home.forecastTitle')}</Text>
      <View style={styles.row}>
        {daily.days.map((day) => (
          <View key={day.date} style={styles.day}>
            <Text style={styles.dayLabel}>{formatForecastDay(day.date, timezone)}</Text>
            <Text style={styles.icon} accessibilityLabel={weatherCodeLabel(day.weatherCode)}>
              {weatherCodeEmoji(day.weatherCode)}
            </Text>
            <Text style={styles.hi}>{formatTemperature(day.temperatureMax, temperatureUnit)}</Text>
            <Text style={styles.lo}>{formatTemperature(day.temperatureMin, temperatureUnit)}</Text>
            {day.precipitationProbabilityMax >= 20 ? (
              <Text style={styles.rain}>{Math.round(day.precipitationProbabilityMax)}%</Text>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#1a1a1a',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    marginBottom: 6,
  },
  icon: {
    fontSize: 22,
    marginBottom: 6,
  },
  hi: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  lo: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  rain: {
    fontSize: 10,
    color: '#1565C0',
    marginTop: 4,
    fontWeight: '600',
  },
});
