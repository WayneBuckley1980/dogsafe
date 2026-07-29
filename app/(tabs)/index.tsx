import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '@/src/context/AppContext';
import { HouseholdVerdictBanner, VerdictCard } from '@/src/components/VerdictCard';
import { HeatWarningBanner } from '@/src/components/HeatWarningBanner';
import { HazardBanner } from '@/src/components/HazardBanner';
import { IndoorActivitiesCard } from '@/src/components/IndoorActivitiesCard';
import { DailyForecastCard } from '@/src/components/DailyForecastCard';
import { AdviceModal } from '@/src/components/AdviceModal';
import { WalkWeatherAlertsBanner } from '@/src/components/WalkWeatherAlertsBanner';
import { PawBurstAnimation, StreakBar, StreakCelebrationAnimation, HappyDogToast } from '@/src/components/StreakAnimations';
import { formatTemperature, formatTemperaturePrecise } from '@/src/utils/temperature';
import { estimatePavementTemperature, buildPavementInput } from '@/src/services/pavement';
import { formatTime } from '@/src/services/weather';
import { getPavementAdvice } from '@/src/services/safetyAdvice';
import { SunPavementWarningBanner } from '@/src/components/SunPavementWarningBanner';
import { ExpoCompatibilityBanner } from '@/src/components/ExpoCompatibilityBanner';
import { EmergencyHomePanel } from '@/src/components/EmergencyHomePanel';
import { VaccinationReminderBanner } from '@/src/components/VaccinationReminderBanner';
import { getVaccinationsDueSoon } from '@/src/services/vaccinationReminders';
import { formatTimeOptions } from '@/src/utils/timeFormat';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { t } = useTranslation();
  const {
    dogs,
    settings,
    location,
    weather,
    weatherUpdatedAt,
    weatherIsStale,
    safety,
    sunPavementWarning,
    walkWeatherAlerts,
    streak,
    showPawBurst,
    showStreakCelebration,
    welcomeStreakDays,
    showHappyDog,
    happyDogMessage,
    loading,
    refreshingWeather,
    error,
    refreshWeather,
    detectLocation,
    searchCities,
    setLocation,
    dismissPawBurst,
    dismissStreakCelebration,
    dismissHappyDog,
  } = useApp();
  const scrollRef = useRef<ScrollView>(null);
  const [cityQuery, setCityQuery] = useState('');
  const [pavementAdviceOpen, setPavementAdviceOpen] = useState(false);
  const [cityResults, setCityResults] = useState<
    Array<{ latitude: number; longitude: number; name: string; country?: string; timezone: string }>
  >([]);

  const timeOptions = formatTimeOptions(settings.timeFormat);

  async function handleCitySearch(text: string) {
    setCityQuery(text);
    if (text.length < 2) {
      setCityResults([]);
      return;
    }
    const results = await searchCities(text);
    setCityResults(results);
  }

  const pavementBySurface = useMemo(() => {
    if (!weather) return [];
    return settings.enabledSurfaces.map((surface) => ({
      surface,
      estimate: estimatePavementTemperature(
        buildPavementInput(weather.current, surface, weather.location.timezone, {
          useLiveHour: true,
        }),
      ),
    }));
  }, [weather, settings.enabledSurfaces]);

  const primarySurface = settings.enabledSurfaces[0] ?? 'asphalt';

  const updatedAtLabel =
    weatherUpdatedAt && weather
      ? formatTime(weatherUpdatedAt, weather.location.timezone, timeOptions)
      : null;

  const worstHeatResult =
    safety && safety.results.length > 0
      ? safety.results.reduce((worst, current) => {
          const levels = ['none', 'watch', 'warning', 'danger'];
          return levels.indexOf(current.heat.level) > levels.indexOf(worst.heat.level) ? current : worst;
        }, safety.results[0])
      : null;

  const householdReasons =
    safety?.results.flatMap((result) =>
      result.reasons.filter((reason) => !reason.startsWith('Conditions look good')),
    ) ?? [];
  const uniqueHouseholdReasons = [...new Set(householdReasons)];

  const vaccinationsDue = useMemo(
    () => getVaccinationsDueSoon(settings.vaccinations),
    [settings.vaccinations],
  );

  const verdictBanner =
    weather && safety ? (
      <HouseholdVerdictBanner
        verdict={safety.verdict}
        worstHeatLevel={safety.worstHeatLevel}
        airTemp={weather.current.temperature}
        feelsLike={weather.current.apparentTemperature}
        winterHazards={safety.allWinterHazards}
        surfaceType={primarySurface}
        reasons={uniqueHouseholdReasons}
      />
    ) : null;

  const dogsSection = weather && safety ? (
    <>
      <Text style={styles.sectionTitle}>Your dogs</Text>
      {dogs.length === 0 ? (
        <View style={styles.emptyDogs}>
          <Text style={styles.emptyText}>Add a dog profile to get personalized safety advice.</Text>
          <Pressable style={styles.primaryButton} onPress={() => router.push('/dogs/new')}>
            <Text style={styles.primaryButtonText}>Add your first dog</Text>
          </Pressable>
        </View>
      ) : (
        safety.results.map((result) => (
          <VerdictCard
            key={result.dog.id}
            result={result}
            temperatureUnit={settings.temperatureUnit}
            surfaceType={primarySurface}
            airTemp={weather.current.temperature}
            feelsLike={weather.current.apparentTemperature}
          />
        ))
      )}
    </>
  ) : null;

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshingWeather} onRefresh={() => refreshWeather()} />
        }
      >
        <Text style={styles.title}>{t('home.title')}</Text>

        <StreakBar streak={streak} timezone={weather?.location.timezone ?? location?.timezone} />

        <VaccinationReminderBanner items={vaccinationsDue} />

        <EmergencyHomePanel
          registeredVet={settings.registeredVet}
          afterAdvice={verdictBanner}
          onExpandAdvice={() => {
            setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: true }), 150);
          }}
        />

        <ExpoCompatibilityBanner />

        <View style={styles.locationCard}>
          <Text style={styles.locationLabel}>{t('home.location')}</Text>
          <Text style={styles.locationValue}>{location?.name ?? t('home.detectingLocation')}</Text>
          {location?.timezone ? (
            <Text style={styles.locationTimezone}>{location.timezone.replace(/_/g, ' ')}</Text>
          ) : null}
          <View style={styles.locationActions}>
            <Pressable style={styles.secondaryButton} onPress={detectLocation}>
              <Text style={styles.secondaryButtonText}>{t('home.useGps')}</Text>
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            placeholder={t('home.searchCity')}
            value={cityQuery}
            onChangeText={handleCitySearch}
          />
          {cityResults.map((result) => (
            <Pressable
              key={`${result.latitude}-${result.longitude}`}
              style={styles.cityResult}
              onPress={() => {
                setLocation(result);
                setCityResults([]);
                setCityQuery('');
              }}
            >
              <Text>{result.name}</Text>
            </Pressable>
          ))}
        </View>

        {loading && !weather && <ActivityIndicator size="large" style={{ marginTop: 24 }} />}
        {error && <Text style={styles.error}>{error}</Text>}

        {weather && safety && (
          <>
            {worstHeatResult && (
              <HeatWarningBanner
                level={safety.worstHeatLevel}
                message={worstHeatResult.heat.message}
                airTemp={weather.current.temperature}
                feelsLike={weather.current.apparentTemperature}
                showCarWarning={worstHeatResult.heat.showCarWarning}
                showHeatstrokePanel={worstHeatResult.heat.showHeatstrokePanel}
                temperatureUnit={settings.temperatureUnit}
              />
            )}

            {sunPavementWarning ? <SunPavementWarningBanner warning={sunPavementWarning} /> : null}

            <WalkWeatherAlertsBanner alerts={walkWeatherAlerts} />

            {dogsSection}

            <View style={styles.weatherCard}>
              <View style={styles.weatherCardHeader}>
                <Text style={styles.sectionTitle}>Current conditions</Text>
                {updatedAtLabel ? (
                  <Text style={[styles.updatedAt, weatherIsStale && styles.updatedAtStale]}>
                    {refreshingWeather
                      ? 'Updating…'
                      : weatherIsStale
                        ? `Last updated ${updatedAtLabel} — refreshing`
                        : `Updated ${updatedAtLabel}`}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.weatherLine}>
                Air: {formatTemperature(weather.current.temperature, settings.temperatureUnit)}
              </Text>
              <Text style={styles.weatherLine}>
                Feels like:{' '}
                {formatTemperature(weather.current.apparentTemperature, settings.temperatureUnit)}
              </Text>
              <Text style={styles.weatherLine}>Humidity: {Math.round(weather.current.humidity)}%</Text>
              <Text style={styles.weatherLine}>
                Wind: {Math.round(weather.current.windSpeed)} km/h · UV {weather.current.uvIndex.toFixed(1)}
              </Text>
              {pavementBySurface.length > 0 && (
                <>
                  <Pressable
                    onPress={() => setPavementAdviceOpen(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Estimated surface temperatures. Tap to learn how we calculate this."
                  >
                    {pavementBySurface.map(({ surface, estimate }) => (
                      <Text key={surface} style={styles.weatherLine}>
                        Est. sunny {surface}:{' '}
                        {formatTemperaturePrecise(estimate.sunnySurface, settings.temperatureUnit)}
                      </Text>
                    ))}
                    <Text style={styles.weatherLine}>
                      Est. shade/grass:{' '}
                      {formatTemperaturePrecise(
                        pavementBySurface[0].estimate.shadeSurface,
                        settings.temperatureUnit,
                      )}{' '}
                      /{' '}
                      {formatTemperaturePrecise(
                        pavementBySurface[0].estimate.grassSurface,
                        settings.temperatureUnit,
                      )}
                    </Text>
                    <Text style={styles.estimateHint}>
                      Tap to see how surface temperatures are estimated
                    </Text>
                  </Pressable>
                  <AdviceModal
                    visible={pavementAdviceOpen}
                    onClose={() => setPavementAdviceOpen(false)}
                    title="Surface temperature estimates"
                    subtitle="Screening tool — not a direct measurement"
                    sections={getPavementAdvice(primarySurface)}
                  />
                </>
              )}
            </View>

            {weather.daily ? (
              <DailyForecastCard
                daily={weather.daily}
                timezone={weather.location.timezone}
                temperatureUnit={settings.temperatureUnit}
              />
            ) : null}

            <View style={styles.handTest}>
              <Text style={styles.handTestTitle}>7-second hand test</Text>
              <Text style={styles.handTestBody}>
                Press the back of your hand on the pavement for 7 seconds. If it is too hot for you,
                it is too hot for paw pads. Estimates are screening tools — not veterinary advice.
              </Text>
            </View>

            <HazardBanner hazards={safety.allWinterHazards} />

            <IndoorActivitiesCard
              airTemp={weather.current.temperature}
              feelsLike={weather.current.apparentTemperature}
              worstHeatLevel={safety.worstHeatLevel}
              winterHazards={safety.allWinterHazards}
              onExpand={() => {
                setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
              }}
            />
          </>
        )}
      </ScrollView>

      <View style={styles.animationLayer} pointerEvents="none">
        <PawBurstAnimation visible={showPawBurst} onFinished={dismissPawBurst} />
        <StreakCelebrationAnimation
          visible={showStreakCelebration}
          streakDays={welcomeStreakDays}
          onFinished={dismissStreakCelebration}
        />
        <HappyDogToast visible={showHappyDog} message={happyDogMessage} onFinished={dismissHappyDog} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  animationLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    elevation: 100,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1565C0',
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#555',
    marginBottom: 16,
    textAlign: 'center',
  },
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  locationLabel: {
    fontSize: 12,
    color: '#777',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  locationValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 4,
  },
  locationTimezone: {
    fontSize: 12,
    color: '#777',
    marginBottom: 8,
  },
  locationActions: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  secondaryButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: '#1565C0',
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
  cityResult: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  error: {
    color: '#C62828',
    marginVertical: 12,
  },
  weatherCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  weatherCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 8,
  },
  updatedAt: {
    fontSize: 12,
    color: '#777',
    flexShrink: 1,
    textAlign: 'right',
  },
  updatedAtStale: {
    color: '#F57F17',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  weatherLine: {
    fontSize: 14,
    color: '#444',
    marginBottom: 4,
  },
  estimateHint: {
    fontSize: 12,
    color: '#1565C0',
    fontWeight: '600',
    marginTop: 4,
  },
  handTest: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  handTestTitle: {
    fontWeight: '800',
    color: '#F57F17',
    marginBottom: 4,
  },
  handTestBody: {
    color: '#5D4037',
    lineHeight: 20,
  },
  emptyDogs: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#1565C0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});
