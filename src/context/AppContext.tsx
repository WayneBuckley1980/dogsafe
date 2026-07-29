import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import type { AppSettings, DogProfile, SurfaceType } from '@/src/types/dog';
import { DEFAULT_SETTINGS } from '@/src/types/dog';
import { syncVaccinationReminders } from '@/src/services/vaccinationReminders';
import { changeAppLanguage, initI18n } from '@/src/i18n';
import i18n from '@/src/i18n';
import { tr } from '@/src/i18n/translate';
import { trackAppOpen, maybeRequestAppReview } from '@/src/services/appReview';
import type { GeoLocation, WeatherSnapshot } from '@/src/types/weather';
import type { HouseholdSafetyResult, WalkWindow } from '@/src/types/safety';
import type { SunPavementWarning } from '@/src/services/pavement';
import type { WalkWeatherAlert } from '@/src/services/walkWeatherAlerts';
import type { StreakState, WalkLogEntry } from '@/src/types/walkLog';
import { getDogProfiles } from '@/src/storage/dogProfiles';
import {
  addWalkLog,
  getWalkLogs,
  updateWalkLogNotes,
} from '@/src/storage/walkLogs';
import { recordDailyOpen } from '@/src/storage/streak';
import {
  getLastVerdict,
  getSavedLocation,
  getSettings,
  getWeatherCache,
  isWeatherCacheStale,
  saveLastVerdict,
  saveLocation,
  saveSettings,
  saveWeatherCache,
} from '@/src/storage/settings';
import { registerBackgroundWeatherFetch } from '@/src/services/backgroundTasks';
import { fetchWeatherForLocation, searchLocations } from '@/src/services/weather';
import { evaluateHouseholdSafetyForSurfaces, getHouseholdSunPavementWarning } from '@/src/services/safetyEngine';
import { findWalkWindows } from '@/src/services/walkWindows';
import { getCurrentWalkWeatherAlerts } from '@/src/services/walkWeatherAlerts';
import { scheduleSafetyNotifications } from '@/src/services/notifications';
import { syncSafetyWidget, syncSafetyWidgetPlaceholder } from '@/src/services/widgetSync';
import * as Location from 'expo-location';

const WEATHER_REFRESH_INTERVAL_MS = 15 * 60 * 1000;

interface RefreshWeatherOptions {
  silent?: boolean;
}

interface AppContextValue {
  dogs: DogProfile[];
  settings: AppSettings;
  location: GeoLocation | null;
  weather: WeatherSnapshot | null;
  weatherUpdatedAt: string | null;
  weatherIsStale: boolean;
  safety: HouseholdSafetyResult | null;
  sunPavementWarning: SunPavementWarning | null;
  walkWindows: WalkWindow[];
  walkWeatherAlerts: WalkWeatherAlert[];
  walkLogs: WalkLogEntry[];
  streak: StreakState;
  showPawBurst: boolean;
  showStreakCelebration: boolean;
  welcomeStreakDays: number;
  showHappyDog: boolean;
  happyDogMessage: string;
  loading: boolean;
  refreshingWeather: boolean;
  error: string | null;
  refreshDogs: () => Promise<void>;
  refreshWalkLogs: () => Promise<void>;
  logWalk: (entry: Omit<WalkLogEntry, 'id' | 'loggedAt'>) => Promise<void>;
  logActivity: (title: string) => Promise<void>;
  updateWalkLogEntry: (id: string, notes: string) => Promise<void>;
  dismissPawBurst: () => void;
  dismissStreakCelebration: () => void;
  dismissHappyDog: () => void;
  refreshWeather: (options?: RefreshWeatherOptions) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  setLocation: (location: GeoLocation) => Promise<void>;
  detectLocation: () => Promise<void>;
  searchCities: (query: string) => Promise<GeoLocation[]>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [dogs, setDogs] = useState<DogProfile[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [location, setLocationState] = useState<GeoLocation | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherUpdatedAt, setWeatherUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshingWeather, setRefreshingWeather] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveHourTick, setLiveHourTick] = useState(0);
  const weatherRef = useRef<WeatherSnapshot | null>(null);
  const weatherUpdatedAtRef = useRef<string | null>(null);
  const locationRef = useRef<GeoLocation | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const notificationSyncRef = useRef<{ signature: string; at: number } | null>(null);
  const [backgroundNotificationTick, setBackgroundNotificationTick] = useState(0);
  const [walkLogs, setWalkLogs] = useState<WalkLogEntry[]>([]);
  const [streak, setStreak] = useState<StreakState>({
    totalStreak: 0,
    lastOpenDate: null,
    openDates: [],
  });
  const [showPawBurst, setShowPawBurst] = useState(false);
  const [showStreakCelebration, setShowStreakCelebration] = useState(false);
  const [welcomeStreakDays, setWelcomeStreakDays] = useState(0);
  const [showHappyDog, setShowHappyDog] = useState(false);
  const [happyDogMessage, setHappyDogMessage] = useState(() => tr('streak.niceOne'));
  const [language, setLanguage] = useState(i18n.language);
  const welcomeStreakDaysRef = useRef(0);

  useEffect(() => {
    welcomeStreakDaysRef.current = welcomeStreakDays;
  }, [welcomeStreakDays]);

  useEffect(() => {
    const onLanguageChanged = (lng: string) => setLanguage(lng);
    i18n.on('languageChanged', onLanguageChanged);
    return () => {
      i18n.off('languageChanged', onLanguageChanged);
    };
  }, []);

  const dismissPawBurst = useCallback(() => {
    setShowPawBurst(false);
    if (welcomeStreakDaysRef.current > 0) {
      setShowStreakCelebration(true);
    }
  }, []);

  const dismissStreakCelebration = useCallback(() => {
    setShowStreakCelebration(false);
    setWelcomeStreakDays(0);
  }, []);

  const dismissHappyDog = useCallback(() => {
    setShowHappyDog(false);
  }, []);

  const applyDailyOpen = useCallback(async (timezone?: string) => {
    const { isFirstOpenToday, streak: updatedStreak } = await recordDailyOpen(timezone);
    setStreak(updatedStreak);
    if (isFirstOpenToday) {
      setWelcomeStreakDays(updatedStreak.totalStreak);
      setShowPawBurst(true);
    }
    if (updatedStreak.totalStreak >= 3) {
      void maybeRequestAppReview('streak_3');
    }
  }, []);

  useEffect(() => {
    weatherRef.current = weather;
  }, [weather]);

  useEffect(() => {
    weatherUpdatedAtRef.current = weatherUpdatedAt;
  }, [weatherUpdatedAt]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  const refreshDogs = useCallback(async () => {
    const profiles = await getDogProfiles();
    setDogs(profiles);
  }, []);

  const refreshWalkLogs = useCallback(async () => {
    const entries = await getWalkLogs();
    setWalkLogs(entries);
  }, []);

  const logWalk = useCallback(async (entry: Omit<WalkLogEntry, 'id' | 'loggedAt'>) => {
    await addWalkLog({ ...entry, loggedAt: new Date().toISOString() });
    await refreshWalkLogs();
    setHappyDogMessage(tr('streak.walkLogged'));
    setShowHappyDog(true);
    void maybeRequestAppReview('walk_logged');
  }, [refreshWalkLogs]);

  const logActivity = useCallback(async (title: string) => {
    await addWalkLog({
      type: 'activity',
      title,
      loggedAt: new Date().toISOString(),
    });
    await refreshWalkLogs();
    setHappyDogMessage(tr('streak.activityLogged'));
    setShowHappyDog(true);
  }, [refreshWalkLogs]);

  const updateWalkLogEntry = useCallback(async (id: string, notes: string) => {
    await updateWalkLogNotes(id, notes);
    await refreshWalkLogs();
  }, [refreshWalkLogs]);

  const syncWeatherFromCache = useCallback(async () => {
    const cacheEntry = await getWeatherCache();
    if (!cacheEntry) return;

    const cachedAtMs = new Date(cacheEntry.cachedAt).getTime();
    const currentUpdatedAtMs = weatherUpdatedAtRef.current
      ? new Date(weatherUpdatedAtRef.current).getTime()
      : 0;

    if (cachedAtMs > currentUpdatedAtMs) {
      setWeather(cacheEntry.snapshot);
      setWeatherUpdatedAt(cacheEntry.cachedAt);
    }
  }, []);

  const refreshWeather = useCallback(async (options?: RefreshWeatherOptions) => {
    const activeLocation = locationRef.current;
    if (!activeLocation) return;

    const silent = options?.silent ?? false;
    const isInitialLoad = weatherRef.current === null;

    if (!silent || isInitialLoad) {
      setRefreshingWeather(true);
    }
    if (isInitialLoad && !silent) {
      setLoading(true);
    }
    if (!silent) {
      setError(null);
    }

    try {
      const snapshot = await fetchWeatherForLocation(activeLocation);
      const fetchedAt = new Date().toISOString();
      setWeather(snapshot);
      setWeatherUpdatedAt(fetchedAt);
      await saveWeatherCache(snapshot);
      if (snapshot.location.timezone && snapshot.location.timezone !== activeLocation.timezone) {
        setLocationState(snapshot.location);
        await saveLocation(snapshot.location);
      }
    } catch (err) {
      if (!silent || isInitialLoad) {
        setError(err instanceof Error ? err.message : tr('errors.loadWeather'));
      }
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
      setRefreshingWeather(false);
    }
  }, []);

  const setLocation = useCallback(async (next: GeoLocation) => {
    setLocationState(next);
    await saveLocation(next);
  }, []);

  const detectLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error(tr('errors.locationPermission'));
      }

      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      const name = [place?.city, place?.region].filter(Boolean).join(', ') || tr('location.current');
      const nextLocation: GeoLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        name,
        country: place?.country ?? undefined,
        timezone: place?.timezone ?? '',
      };
      await setLocation(nextLocation);
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('errors.detectLocation'));
      setLoading(false);
    }
  }, [setLocation]);

  const searchCities = useCallback(async (query: string) => {
    const results = await searchLocations(query);
    return results.map((result) => ({
      latitude: result.latitude,
      longitude: result.longitude,
      name: `${result.name}, ${result.country}`,
      country: result.country,
      timezone: result.timezone,
    }));
  }, []);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    await saveSettings(next);
    if (partial.languagePreference !== undefined) {
      changeAppLanguage(next.languagePreference);
    }
    if (
      partial.vaccinations !== undefined ||
      partial.notificationsEnabled !== undefined
    ) {
      await syncVaccinationReminders(next.vaccinations, next.notificationsEnabled);
    }
  }, [settings]);

  useEffect(() => {
    async function bootstrap() {
      const [storedSettings, storedLocation, cacheEntry] = await Promise.all([
        getSettings(),
        getSavedLocation(),
        getWeatherCache(),
      ]);
      setSettings(storedSettings);
      initI18n(storedSettings.languagePreference);
      void trackAppOpen();
      if (storedLocation) {
        setLocationState(storedLocation);
      }
      if (cacheEntry) {
        setWeather(cacheEntry.snapshot);
        setWeatherUpdatedAt(cacheEntry.cachedAt);
      }
      await refreshDogs();
      await refreshWalkLogs();
      await applyDailyOpen(storedLocation?.timezone);
      await registerBackgroundWeatherFetch();
      syncSafetyWidgetPlaceholder(tr('widget.loadingWeather'));
      await syncVaccinationReminders(
        storedSettings.vaccinations,
        storedSettings.notificationsEnabled,
      );
      if (!storedLocation) {
        await detectLocation();
      }
    }
    bootstrap();
  }, [applyDailyOpen, detectLocation, refreshDogs, refreshWalkLogs]);

  useEffect(() => {
    if (location) {
      refreshWeather();
    }
  }, [location, refreshWeather]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      appStateRef.current = nextState;

      if (nextState === 'background' || nextState === 'inactive') {
        setBackgroundNotificationTick((tick) => tick + 1);
      }

      if (nextState !== 'active') return;

      void (async () => {
        await applyDailyOpen(locationRef.current?.timezone);

        if (!locationRef.current) return;

        await syncWeatherFromCache();
        await refreshWeather({ silent: true });
      })();
    });

    return () => subscription.remove();
  }, [applyDailyOpen, refreshWeather, syncWeatherFromCache]);

  useEffect(() => {
    if (!location) return;

    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        void refreshWeather({ silent: true });
      }
    }, WEATHER_REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [location, refreshWeather]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        setLiveHourTick((tick) => tick + 1);
      }
    }, 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const weatherIsStale = useMemo(
    () => (weatherUpdatedAt ? isWeatherCacheStale(weatherUpdatedAt) : false),
    [weatherUpdatedAt],
  );

  const safety = useMemo(() => {
    if (!weather) return null;
    return evaluateHouseholdSafetyForSurfaces(
      dogs,
      weather.current,
      settings.enabledSurfaces,
      weather.location.timezone,
      { useLiveHour: true, temperatureUnit: settings.temperatureUnit },
    );
  }, [dogs, weather, settings.enabledSurfaces, settings.temperatureUnit, liveHourTick, language]);

  const sunPavementWarning = useMemo(() => {
    if (!weather || dogs.length === 0) return null;
    return getHouseholdSunPavementWarning(
      dogs,
      weather.current,
      settings.enabledSurfaces,
      weather.location.timezone,
      { useLiveHour: true, temperatureUnit: settings.temperatureUnit },
    );
  }, [dogs, weather, settings.enabledSurfaces, settings.temperatureUnit, liveHourTick, language]);

  const walkWindows = useMemo(() => {
    if (!weather) return [];
    return findWalkWindows(
      dogs,
      weather.hourly,
      settings.enabledSurfaces,
      weather.location.timezone,
      24,
      settings.timeFormat === '12h',
      settings.temperatureUnit,
    );
  }, [dogs, weather, settings.enabledSurfaces, settings.timeFormat, settings.temperatureUnit, language]);

  const walkWeatherAlerts = useMemo(() => {
    if (!weather) return [];
    return getCurrentWalkWeatherAlerts(weather.current);
  }, [weather, language]);

  useEffect(() => {
    async function syncNotifications() {
      if (!weather || !safety) return;

      const signature = [
        safety.verdict,
        safety.worstHeatLevel,
        walkWindows[0]?.startTime ?? '',
        settings.notificationsEnabled,
        settings.heatAlertsEnabled,
        settings.walkWindowAlertsEnabled,
        settings.conditionChangeAlertsEnabled,
        settings.morningSummaryEnabled,
      ].join('|');
      const now = Date.now();
      const allowImmediate = appStateRef.current !== 'active';
      const lastSync = notificationSyncRef.current;
      if (
        !allowImmediate &&
        lastSync &&
        lastSync.signature === signature &&
        now - lastSync.at < 60_000
      ) {
        return;
      }
      notificationSyncRef.current = { signature, at: now };

      const previousVerdict = await getLastVerdict();
      await scheduleSafetyNotifications({
        settings,
        safety,
        walkWindows,
        hourly: weather.hourly,
        dogs,
        surfaceTypes: settings.enabledSurfaces,
        timezone: weather.location.timezone,
        previousVerdict,
        allowImmediate,
        weather: {
          temperature: weather.current.temperature,
          apparentTemperature: weather.current.apparentTemperature,
          temperatureUnit: settings.temperatureUnit,
        },
      });
      if (allowImmediate) {
        await saveLastVerdict(safety.verdict);
      }
    }
    syncNotifications();
  }, [weather, safety, walkWindows, settings, dogs, location, backgroundNotificationTick]);

  useEffect(() => {
    if (!weather || !safety) return;

    void syncSafetyWidget({
      verdict: safety.verdict,
      temperature: weather.current.temperature,
      temperatureUnit: settings.temperatureUnit,
      locationName: location?.name ?? weather.location.name,
      timezone: weather.location.timezone,
      walkWindow: walkWindows[0] ?? null,
      primaryDog: dogs[0] ?? null,
      hour12: settings.timeFormat === '12h',
    });
  }, [
    weather,
    safety,
    walkWindows,
    dogs,
    settings.temperatureUnit,
    settings.timeFormat,
    location?.name,
    liveHourTick,
  ]);

  const value: AppContextValue = {
    dogs,
    settings,
    location,
    weather,
    weatherUpdatedAt,
    weatherIsStale,
    safety,
    sunPavementWarning,
    walkWindows,
    walkWeatherAlerts,
    walkLogs,
    streak,
    showPawBurst,
    showStreakCelebration,
    welcomeStreakDays,
    showHappyDog,
    happyDogMessage,
    loading,
    refreshingWeather,
    error,
    refreshDogs,
    refreshWalkLogs,
    logWalk,
    logActivity,
    updateWalkLogEntry,
    dismissPawBurst,
    dismissStreakCelebration,
    dismissHappyDog,
    refreshWeather,
    updateSettings,
    setLocation,
    detectLocation,
    searchCities,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
