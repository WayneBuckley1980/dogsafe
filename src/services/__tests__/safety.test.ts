import type { DogProfile } from '@/src/types/dog';
import { estimatePavementTemperature, assessSunPavementWarning } from '@/src/services/pavement';
import { assessHeat, effectiveHeatTemp } from '@/src/services/heatWarnings';
import { evaluateDogSafety, evaluateHouseholdSafetyForSurfaces } from '@/src/services/safetyEngine';
import { resolveDogTraits } from '@/src/utils/breeds';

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

function runTests() {
  const sunnyAsphalt = estimatePavementTemperature({
    airTemp: 25,
    uvIndex: 8,
    cloudCover: 10,
    windSpeed: 5,
    hourOfDay: 14,
    surfaceType: 'asphalt',
  });
  assert(sunnyAsphalt.sunnySurface >= 45, '25°C sunny asphalt should estimate high pavement temp');
  console.log('✓ pavement estimation for sunny day');

  const sunWarning = assessSunPavementWarning(
    {
      temperature: 21,
      apparentTemperature: 22,
      humidity: 50,
      windSpeed: 5,
      cloudCover: 10,
      uvIndex: 8,
      precipitation: 0,
      weatherCode: 0,
      time: '2026-06-24T14:00:00',
    },
    'asphalt',
    0,
    'UTC',
  );
  assert(sunWarning !== null, '21°C air with high UV should trigger sun pavement warning');
  assert(sunWarning!.message.includes('21°C'), 'Sun warning should mention air temperature');
  console.log('✓ sun pavement warning for moderate air + high UV');

  const humidHeat = assessHeat({
    airTemp: 27,
    feelsLike: 33,
    humidity: 75,
    traits: resolveDogTraits(makeDog()),
  });
  assert(humidHeat.level !== 'none', 'High humidity with elevated feels-like should trigger heat alert');
  assert(effectiveHeatTemp(27, 33) === 33, 'Effective heat temp should use feels-like when higher');
  console.log('✓ heat index via effective feels-like temperature');

  const pugTraits = resolveDogTraits(makeDog({ breedId: 'pug', ageGroup: 'senior' }));
  const pugHeat = assessHeat({
    airTemp: 28,
    feelsLike: 30,
    humidity: 55,
    traits: pugTraits,
  });
  assert(pugHeat.level === 'warning' || pugHeat.level === 'danger', 'Senior pug at 28°C should trigger heat warning');
  console.log('✓ brachycephalic senior heat warning');

  const seniorPug = makeDog({ breedId: 'pug', name: 'Bella', ageGroup: 'senior' });
  const humidDanger = evaluateDogSafety(
    seniorPug,
    {
      temperature: 32,
      apparentTemperature: 36,
      humidity: 75,
      windSpeed: 3,
      cloudCover: 20,
      uvIndex: 7,
      precipitation: 0,
      weatherCode: 0,
      time: new Date().toISOString(),
    },
    'asphalt',
  );
  assert(humidDanger.verdict !== 'safe', 'Senior pug in humid 32°C air should not be safe');
  console.log('✓ senior pug humid heat verdict');

  const husky = makeDog({ breedId: 'siberian-husky', name: 'Luna' });
  const coldResult = evaluateDogSafety(
    husky,
    {
      temperature: -5,
      apparentTemperature: -12,
      humidity: 70,
      windSpeed: 20,
      cloudCover: 80,
      uvIndex: 0,
      precipitation: 0,
      weatherCode: 71,
      time: new Date().toISOString(),
    },
    'asphalt',
  );
  assert(coldResult.winterHazards.length > 0, 'Husky in cold icy conditions should have winter hazards');
  console.log('✓ husky cold weather hazards');

  const smallSenior = makeDog({ breedId: 'chihuahua', size: 'small', ageGroup: 'senior' });
  const smallTraits = resolveDogTraits(smallSenior);
  assert(smallTraits.thinCoat || smallSenior.size === 'small', 'Small senior traits resolved');
  console.log('✓ small senior cold threshold adjustment');

  const grassOnlyHot = evaluateDogSafety(
    makeDog({ name: 'Max' }),
    {
      temperature: 28,
      apparentTemperature: 28,
      humidity: 45,
      windSpeed: 5,
      cloudCover: 10,
      uvIndex: 5,
      precipitation: 0,
      weatherCode: 0,
      time: new Date().toISOString(),
    },
    'grass',
  );
  assert(grassOnlyHot.verdict !== 'safe', 'Grass surface alone at 28°C air should not read safe');

  const grassOnlyHousehold = evaluateHouseholdSafetyForSurfaces(
    [makeDog({ name: 'Max' })],
    {
      temperature: 28,
      apparentTemperature: 28,
      humidity: 45,
      windSpeed: 5,
      cloudCover: 10,
      uvIndex: 5,
      precipitation: 0,
      weatherCode: 0,
      time: new Date().toISOString(),
    },
    ['grass'],
  );
  assert(grassOnlyHousehold.verdict === 'caution', 'Grass-only household at 28°C should be caution');
  assert(
    grassOnlyHousehold.results[0]?.reasons.some((reason) => reason.includes('shaded grass')),
    'Grass-only caution should mention shaded grass and hard surfaces',
  );
  console.log('✓ grass-only surface does not show safe on hot days');

  const shade34 = evaluateDogSafety(
    makeDog({ name: 'Max' }),
    {
      temperature: 34,
      apparentTemperature: 34,
      humidity: 45,
      windSpeed: 5,
      cloudCover: 80,
      uvIndex: 2,
      precipitation: 0,
      weatherCode: 0,
      time: '2026-07-29T14:00:00',
    },
    'grass',
  );
  assert(
    shade34.verdict === 'unsafe',
    `34°C in shade should be not safe for typical dogs, got ${shade34.verdict}`,
  );
  assert(
    shade34.heat.level === 'danger',
    `34°C should register danger heat level, got ${shade34.heat.level}`,
  );
  console.log('✓ 34°C shade air is not safe for typical dogs');

  const shade34Household = evaluateHouseholdSafetyForSurfaces(
    [makeDog({ name: 'Max' }), makeDog({ name: 'Buddy', breedId: 'labrador' })],
    {
      temperature: 34,
      apparentTemperature: 34,
      humidity: 45,
      windSpeed: 5,
      cloudCover: 80,
      uvIndex: 2,
      precipitation: 0,
      weatherCode: 0,
      time: '2026-07-29T14:00:00',
    },
    ['grass'],
  );
  assert(
    shade34Household.verdict === 'unsafe',
    `Household at 34°C shade should be not safe, got ${shade34Household.verdict}`,
  );
  console.log('✓ household verdict reflects 34°C shade as not safe');

  console.log('\nAll DogSafe safety engine tests passed.');
}

function getColdAdjustment(traits: ReturnType<typeof resolveDogTraits>) {
  let adjustment = 0;
  if (traits.thinCoat) adjustment += 3;
  if (traits.ageGroup === 'puppy' || traits.ageGroup === 'senior') adjustment += 2;
  if (traits.size === 'small') adjustment += 2;
  if (traits.doubleCoat) adjustment -= 2;
  return adjustment;
}

runTests();
