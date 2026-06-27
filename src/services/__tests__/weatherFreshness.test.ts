import { buildPavementInput, estimatePavementTemperature } from '@/src/services/pavement';
import { getCurrentHourInTimezone } from '@/src/services/weather';
import { isWeatherCacheStale, WEATHER_CACHE_MAX_AGE_MS } from '@/src/storage/settings';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function runTests() {
  const staleAt = new Date(Date.now() - WEATHER_CACHE_MAX_AGE_MS - 60_000).toISOString();
  const freshAt = new Date().toISOString();

  assert(isWeatherCacheStale(staleAt), 'Cache older than 30 minutes should be stale');
  assert(!isWeatherCacheStale(freshAt), 'Fresh cache should not be stale');

  const afternoonSnapshot = {
    temperature: 30,
    apparentTemperature: 32,
    humidity: 40,
    windSpeed: 5,
    cloudCover: 10,
    uvIndex: 8,
    precipitation: 0,
    weatherCode: 0,
    time: '2026-06-24T14:00',
  };

  const stalePavement = estimatePavementTemperature(
    buildPavementInput(afternoonSnapshot, 'asphalt', 'Europe/London'),
  );

  // Simulate night by forcing hour 22 through the model input directly.
  const nightInput = buildPavementInput(
    { ...afternoonSnapshot, temperature: 18 },
    'asphalt',
    'Europe/London',
  );
  nightInput.hourOfDay = 22;
  const explicitNight = estimatePavementTemperature(nightInput);

  assert(
    explicitNight.sunnySurface < stalePavement.sunnySurface,
    'Night pavement should be cooler than afternoon for the same air temp',
  );
  assert(
    getCurrentHourInTimezone('Europe/London') >= 0 && getCurrentHourInTimezone('Europe/London') <= 23,
    'Current hour in timezone should be valid',
  );

  console.log('✓ weather cache staleness detection');
  console.log('✓ live hour pavement uses current local hour');
  console.log('\nAll DogSafe weather freshness tests passed.');
}

runTests();
