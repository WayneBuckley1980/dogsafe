import type { DogProfile } from '@/src/types/dog';
import type { HourlyForecast } from '@/src/types/weather';
import { findWalkWindows } from '@/src/services/walkWindows';

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function makeDog(overrides: Partial<DogProfile> = {}): DogProfile {
  return {
    id: 'test-dog',
    name: 'Test Dog',
    breedId: 'labrador',
    size: 'medium',
    ageGroup: 'adult',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

function hourIso(day: string, hour: number): string {
  return `${day}T${String(hour).padStart(2, '0')}:00:00.000Z`;
}

function makeHotDayForecast(): HourlyForecast {
  const day = '2026-06-24';
  const hours = Array.from({ length: 24 }, (_, index) => index);
  const apparentTemps = hours.map((hour) => {
    if (hour >= 11 && hour <= 16) return 32;
    if (hour >= 7 && hour <= 10) return 18;
    if (hour >= 17 && hour <= 20) return 22;
    return 14;
  });

  return {
    time: hours.map((hour) => hourIso(day, hour)),
    temperature: apparentTemps,
    apparentTemperature: apparentTemps,
    humidity: hours.map(() => 45),
    windSpeed: hours.map(() => 8),
    cloudCover: hours.map(() => 20),
    uvIndex: hours.map((hour) => (hour >= 10 && hour <= 16 ? 7 : 1)),
    precipitation: hours.map(() => 0),
    weatherCode: hours.map(() => 0),
  };
}

function makeColdAllDaySafeForecast(): HourlyForecast {
  const day = '2026-01-15';
  const hours = Array.from({ length: 24 }, (_, index) => index);

  return {
    time: hours.map((hour) => hourIso(day, hour)),
    temperature: hours.map(() => -5),
    apparentTemperature: hours.map(() => -5),
    humidity: hours.map(() => 50),
    windSpeed: hours.map(() => 5),
    cloudCover: hours.map(() => 40),
    uvIndex: hours.map(() => 0),
    precipitation: hours.map(() => 0),
    weatherCode: hours.map(() => 0),
  };
}

function windowStartHour(window: { startTime: string }): number {
  return new Date(window.startTime).getUTCHours();
}

function windowDurationHours(window: { startTime: string; endTime: string }): number {
  return (new Date(window.endTime).getTime() - new Date(window.startTime).getTime()) / (60 * 60 * 1000);
}

function runTests() {
  const dog = makeDog();
  const hourly = makeHotDayForecast();
  const windows = findWalkWindows([dog], hourly, ['grass'], 'UTC');

  assert(windows.length > 0, 'Should find at least one walk window');
  assert(windows.length <= 3, 'Should return at most three windows');

  const labels = windows.map((window) => window.label).join(', ');

  for (const window of windows) {
    const duration = windowDurationHours(window);
    assert(duration >= 2 && duration <= 3, `Window ${window.label} should be 2–3 hours, got ${duration}`);
    assert(duration <= 3, `Window ${window.label} must not span more than 3 hours`);
  }

  const safeWindows = windows.filter((window) => window.verdict === 'safe');
  assert(safeWindows.length >= 2, `Expected multiple safe windows, got: ${labels}`);
  assert(
    !windows.some((window) => window.verdict === 'caution') || safeWindows.length === 3,
    'Caution windows should only appear when fewer than three safe options exist',
  );

  console.log('✓ walk windows are concise and favour cooler periods');
  console.log('  windows:', labels);

  const husky = makeDog({ breedId: 'siberian-husky', name: 'Luna', size: 'large' });
  const coldHourly = makeColdAllDaySafeForecast();
  const coldWindows = findWalkWindows([husky], coldHourly, ['grass'], 'UTC');

  assert(coldWindows.length >= 2, 'Cold all-day safe forecast should show multiple windows');
  assert(
    coldWindows.length >= 3,
    `Expected morning, afternoon, and evening windows, got: ${coldWindows.map((w) => w.label).join(', ')}`,
  );
  assert(
    coldWindows.every((window) => window.verdict === 'safe'),
    'Cold all-day safe forecast should only show safe windows',
  );

  const coldStartHours = coldWindows.map((window) => windowStartHour(window));
  const daytimeWindows = coldStartHours.filter((hour) => hour >= 5 && hour < 22);
  assert(
    daytimeWindows.length >= 2,
    `Expected daytime walk windows, got starts at hours: ${coldStartHours.join(', ')}`,
  );
  assert(
    !coldWindows.every((window) => windowStartHour(window) >= 21 || windowStartHour(window) <= 3),
    'Cold all-day safe forecast should not only show late-night windows',
  );

  console.log('✓ cold all-day safe forecast shows daytime windows');
  console.log('  windows:', coldWindows.map((window) => window.label).join(', '));

  console.log('\nAll DogSafe walk window tests passed.');
}

runTests();
