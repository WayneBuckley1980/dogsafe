import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/src/context/AppContext';
import { WalkWindowTimeline } from '@/src/components/WalkWindowTimeline';
import { HourlyVerdictTimeline } from '@/src/components/HourlyVerdictTimeline';
import { WalkWeatherAlertsBanner } from '@/src/components/WalkWeatherAlertsBanner';
import { formatTime } from '@/src/services/weather';
import { formatTimeOptions } from '@/src/utils/timeFormat';
import { findPeakHeatHour, getHourlyVerdictSlots } from '@/src/services/walkWindows';

export default function WalkWindowsScreen() {
  const { t } = useTranslation();
  const { walkWindows, weather, dogs, settings, walkWeatherAlerts } = useApp();
  const timeOptions = formatTimeOptions(settings.timeFormat);
  const peakHeat = weather ? findPeakHeatHour(weather.hourly) : null;
  const hourlySlots =
    weather && dogs.length > 0
      ? getHourlyVerdictSlots(
          dogs,
          weather.hourly,
          settings.enabledSurfaces,
          weather.location.timezone,
          24,
          settings.temperatureUnit,
        )
      : [];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t('walkWindows.title')}</Text>
      <Text style={styles.subtitle}>{t('walkWindows.subtitle')}</Text>

      {dogs.length === 0 && (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>{t('walkWindows.noDogsNotice')}</Text>
        </View>
      )}

      <WalkWeatherAlertsBanner alerts={walkWeatherAlerts} />

      {peakHeat && (
        <View style={styles.peakHeat}>
          <Text style={styles.peakHeatTitle}>{t('walkWindows.peakHeatTitle')}</Text>
          <Text style={styles.peakHeatTime}>
            {formatTime(peakHeat, weather?.location.timezone, timeOptions)}
          </Text>
        </View>
      )}

      {hourlySlots.length > 0 && (
        <HourlyVerdictTimeline
          slots={hourlySlots}
          timezone={weather?.location.timezone}
          hour12={settings.timeFormat === '12h'}
        />
      )}

      <WalkWindowTimeline windows={walkWindows} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1a1a1a',
    marginTop: 8,
  },
  subtitle: {
    color: '#666',
    marginBottom: 16,
  },
  notice: {
    backgroundColor: '#FFF3E0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  noticeText: {
    color: '#E65100',
  },
  peakHeat: {
    backgroundColor: '#FFEBEE',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  peakHeatTitle: {
    fontWeight: '700',
    color: '#C62828',
  },
  peakHeatTime: {
    fontSize: 18,
    fontWeight: '800',
    color: '#B71C1C',
    marginTop: 4,
  },
});
