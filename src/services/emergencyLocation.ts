export interface EmergencyLocationInfo {
  /** Human-readable line for the vet (street/area or coordinates). */
  label: string;
  /** Exact coordinates for copy/share. */
  coordinates: string;
  /** Optional reverse-geocoded address. */
  address?: string;
  detail: string;
  copyText: string;
  mapsUrl: string;
}

export async function getEmergencyLocationInfo(
  latitude: number,
  longitude: number,
  accuracyMeters?: number,
): Promise<EmergencyLocationInfo> {
  const coordinates = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  const accuracyDetail =
    accuracyMeters !== undefined ? `Accuracy ±${Math.round(accuracyMeters)} m` : undefined;
  const mapsUrl = `https://maps.apple.com/?ll=${latitude},${longitude}&q=My+location`;

  let address: string | undefined;
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?` +
      `lat=${latitude}&lon=${longitude}&format=json&zoom=18&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'DogSafe/1.0 (emergency location; contact: wayne.buckley@hotmail.co.uk)',
      },
    });
    if (response.ok) {
      const data = (await response.json()) as {
        display_name?: string;
        address?: Record<string, string>;
      };
      if (data.display_name) {
        address = shortenAddress(data.display_name);
      }
    }
  } catch {
    // fall back to coordinates only
  }

  const label = address ?? coordinates;
  const copyText = address ? `${address}\n${coordinates}` : coordinates;

  return {
    label,
    coordinates,
    address,
    detail:
      accuracyDetail ??
      'Tell the vet these coordinates or tap Open in Maps to share your spot.',
    copyText,
    mapsUrl,
  };
}

/** Keep the first ~3 parts of a Nominatim display name for phone readability. */
function shortenAddress(displayName: string): string {
  const parts = displayName.split(',').map((part) => part.trim());
  if (parts.length <= 4) return parts.join(', ');
  return parts.slice(0, 4).join(', ');
}
