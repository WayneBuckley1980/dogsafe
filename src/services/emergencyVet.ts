export interface EmergencyVetResult {
  name: string;
  phone?: string;
  address?: string;
  distanceKm?: number;
}

interface NominatimResult {
  display_name?: string;
  lat?: string;
  lon?: string;
  extratags?: { phone?: string };
}

const CACHE_TTL_MS = 30 * 60 * 1000;
let cachedVet: { result: EmergencyVetResult | null; at: number; key: string } | null = null;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extractPhoneFromDisplayName(name: string): string | undefined {
  const match = name.match(/(\+?\d[\d\s()-]{7,}\d)/);
  return match?.[1]?.replace(/\s+/g, '');
}

export async function findNearestEmergencyVet(
  latitude: number,
  longitude: number,
): Promise<EmergencyVetResult | null> {
  const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  if (cachedVet && cachedVet.key === cacheKey && Date.now() - cachedVet.at < CACHE_TTL_MS) {
    return cachedVet.result;
  }

  const queries = ['emergency veterinary clinic', '24 hour vet', 'veterinary hospital'];
  let best: EmergencyVetResult | null = null;

  for (const query of queries) {
    const url =
      `https://nominatim.openstreetmap.org/search?` +
      `q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1` +
      `&lat=${latitude}&lon=${longitude}&bounded=0`;

    try {
      const response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'DogSafe/1.0 (emergency vet lookup; contact: wayne.buckley@hotmail.co.uk)',
        },
      });
      if (!response.ok) continue;

      const results = (await response.json()) as NominatimResult[];
      for (const item of results) {
        if (!item.lat || !item.lon) continue;
        const distanceKm = haversineKm(latitude, longitude, Number(item.lat), Number(item.lon));
        const name = item.display_name?.split(',')[0] ?? 'Emergency vet';
        const phone = item.extratags?.phone ?? extractPhoneFromDisplayName(item.display_name ?? '');

        const candidate: EmergencyVetResult = {
          name,
          phone,
          address: item.display_name,
          distanceKm,
        };

        if (!best || (best.distanceKm ?? Infinity) > distanceKm) {
          best = candidate;
        }
      }
    } catch {
      // try next query
    }
  }

  cachedVet = { result: best, at: Date.now(), key: cacheKey };
  return best;
}
