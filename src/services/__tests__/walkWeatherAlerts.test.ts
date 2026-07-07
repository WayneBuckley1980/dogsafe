import assert from 'node:assert/strict';
import {
  escalateVerdictForWeatherAlerts,
  evaluateWalkWeatherAlerts,
} from '@/src/services/walkWeatherAlerts';

const stormAlerts = evaluateWalkWeatherAlerts({
  weatherCode: 95,
  precipitation: 4,
  windSpeed: 20,
});
assert(stormAlerts.some((alert) => alert.type === 'storm'), 'storm code should trigger storm alert');

const windAlerts = evaluateWalkWeatherAlerts({
  weatherCode: 0,
  precipitation: 0,
  windSpeed: 45,
});
assert(windAlerts.some((alert) => alert.type === 'high_wind'), 'high wind should trigger alert');

assert.equal(
  escalateVerdictForWeatherAlerts('safe', stormAlerts),
  'unsafe',
  'storm should escalate safe to unsafe',
);

console.log('walkWeatherAlerts tests passed');
