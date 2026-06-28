import { formatForecastDay, formatTime, parseWeatherTime } from '@/src/services/weather';
import { findWalkWindows } from '@/src/services/walkWindows';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function runTests() {
  const iso = '2026-06-24T14:00';
  const london = parseWeatherTime(iso, 'Europe/London');
  const newYork = parseWeatherTime(iso, 'America/New_York');

  assert(
    formatTime(iso, 'Europe/London') === '14:00',
    `London time should stay 14:00, got ${formatTime(iso, 'Europe/London')}`,
  );
  assert(
    formatTime(iso, 'America/New_York') === '14:00',
    `New York local parsing should display 14:00, got ${formatTime(iso, 'America/New_York')}`,
  );
  assert(
    london.getTime() !== newYork.getTime(),
    'Same wall-clock time in different zones should map to different UTC instants',
  );

  assert(formatTime(iso, '') === '14:00', 'Empty timezone should not throw');
  assert(formatTime(iso) === '14:00', 'Missing timezone should not throw');
  assert(formatForecastDay('2026-06-24', '') !== '', 'Daily forecast with empty timezone should not throw');
  assert(formatForecastDay('2026-06-24', 'Europe/London') !== '', 'Daily forecast with timezone should format');

  const hourly = {
    time: ['2026-06-24T06:00', '2026-06-24T07:00', '2026-06-24T08:00', '2026-06-24T09:00'],
    temperature: [14, 15, 16, 17],
    apparentTemperature: [14, 15, 16, 17],
    humidity: [45, 45, 45, 45],
    windSpeed: [8, 8, 8, 8],
    cloudCover: [20, 20, 20, 20],
    uvIndex: [1, 1, 1, 1],
    precipitation: [0, 0, 0, 0],
    weatherCode: [0, 0, 0, 0],
  };
  const dog = {
    id: '1',
    name: 'Test',
    breedId: 'labrador',
    size: 'medium' as const,
    ageGroup: 'adult' as const,
    createdAt: '',
    updatedAt: '',
  };
  const windows = findWalkWindows([dog], hourly, ['grass'], '');
  assert(windows.length > 0, 'Walk windows with empty timezone should not throw');
  assert(windows[0].label.includes('–'), `Walk window label should be formatted, got ${windows[0].label}`);

  console.log('✓ weather times respect location timezone');
  console.log('✓ empty timezone handling is defensive');
  console.log('\nAll DogSafe timezone tests passed.');
}

runTests();
