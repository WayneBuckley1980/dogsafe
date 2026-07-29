import {
  buildScheduledNotifications,
  isMaterialVerdictChange,
  NOTIFICATION_IDS,
  pickImmediateAlert,
} from '@/src/services/notificationLogic';
import type { AppSettings } from '@/src/types/dog';
import type { HouseholdSafetyResult, WalkWindow } from '@/src/types/safety';
import type { HourlyForecast } from '@/src/types/weather';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const baseSettings: AppSettings = {
  temperatureUnit: 'celsius',
  timeFormat: '24h',
  enabledSurfaces: ['asphalt'],
  notificationsEnabled: true,
  heatAlertsEnabled: true,
  walkWindowAlertsEnabled: true,
  conditionChangeAlertsEnabled: true,
  morningSummaryEnabled: true,
  languagePreference: 'auto',
  vaccinations: [],
};

const baseSafety: HouseholdSafetyResult = {
  verdict: 'caution',
  results: [],
  worstHeatLevel: 'warning',
  allWinterHazards: [],
};

const walkWindows: WalkWindow[] = [
  {
    startTime: '2026-06-28T08:00:00.000Z',
    endTime: '2026-06-28T10:00:00.000Z',
    score: 90,
    verdict: 'safe',
    label: '8–10am',
    reason: 'Cooler morning air',
  },
];

const hourly: HourlyForecast = {
  time: ['2026-06-28T08:00:00.000Z', '2026-06-28T14:00:00.000Z'],
  temperature: [18, 30],
  apparentTemperature: [18, 32],
  humidity: [50, 40],
  windSpeed: [8, 6],
  cloudCover: [20, 10],
  uvIndex: [2, 7],
  precipitation: [0, 0],
  weatherCode: [0, 0],
};

assert(isMaterialVerdictChange('safe', 'caution'), 'safe -> caution is material');
assert(isMaterialVerdictChange('safe', 'unsafe'), 'safe -> unsafe is material');
assert(!isMaterialVerdictChange('unsafe', 'caution'), 'unsafe -> caution is not material');
assert(!isMaterialVerdictChange('caution', 'caution'), 'same verdict is not material');
assert(!isMaterialVerdictChange(null, 'unsafe'), 'first run should not alert');

const scheduled = buildScheduledNotifications({
  settings: baseSettings,
  safety: baseSafety,
  walkWindows,
  hourly,
  dogs: [],
  surfaceTypes: ['asphalt'],
  nowMs: Date.parse('2026-06-28T06:00:00.000Z'),
  weather: {
    temperature: 22,
    apparentTemperature: 24,
    temperatureUnit: 'celsius',
  },
});

assert(
  scheduled.some((item) => item.identifier === NOTIFICATION_IDS.morningSummary),
  'morning summary should be scheduled',
);
assert(
  scheduled.some((item) => item.content.title.includes('morning')),
  'morning summary should have a descriptive title',
);
assert(
  scheduled.some((item) => item.content.channelId === 'dogsafe-caution'),
  'caution verdict should use amber channel',
);
assert(
  scheduled.some((item) => item.identifier === NOTIFICATION_IDS.afternoonSummary),
  'afternoon summary should be scheduled',
);
assert(
  !scheduled.some((item) => item.trigger.kind === 'date' && item.identifier === NOTIFICATION_IDS.heatSpike),
  'past heat spike alerts should not be scheduled',
);

const immediate = pickImmediateAlert({
  settings: baseSettings,
  safety: baseSafety,
  walkWindows,
  hourly,
  dogs: [],
  surfaceTypes: ['asphalt'],
  previousVerdict: 'safe',
});

assert(immediate?.kind === 'condition-change', 'condition change takes priority over heat');
assert(immediate?.content.title === 'Walk conditions changed', 'condition alert has explicit title');
assert(immediate?.content.data.url === '/(tabs)/windows', 'notifications deep link to walk times');

const heatOnly = pickImmediateAlert({
  settings: baseSettings,
  safety: { ...baseSafety, verdict: 'caution' },
  walkWindows,
  hourly,
  dogs: [],
  surfaceTypes: ['asphalt'],
  previousVerdict: 'caution',
});

assert(heatOnly?.kind === 'heat', 'heat alert should fire when verdict unchanged');

console.log('notifications.test.ts: all assertions passed');
