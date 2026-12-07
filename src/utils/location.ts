import * as Location from "expo-location";

export interface BreakdownLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  formattedAddress: string | null;
}

export interface MechanicLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  formattedAddress: string | null;
}

function formatPlacemark(
  place: Location.LocationGeocodedAddress | undefined,
): string | null {
  if (!place) return null;

  const streetPart = [place.streetNumber, place.street]
    .filter(Boolean)
    .join(" ")
    .trim();

  const primary =
    streetPart || place.name?.trim() || place.district?.trim() || "";
  const locality = place.city?.trim() || place.subregion?.trim() || "";
  const region = place.region?.trim() || "";

  // Deduplicate parts so we don't get "Cagayan de Oro, Cagayan de Oro"
  const parts: string[] = [];
  for (const part of [primary, locality, region]) {
    if (!part) continue;
    const exists = parts.some(
      (existing) => existing.toLowerCase() === part.toLowerCase(),
    );
    if (!exists) parts.push(part);
  }

  return parts.length > 0 ? parts.slice(0, 2).join(", ") : null;
}

/**
 * Free reverse geocoding via the phone's OS geocoder (no API key required).
 * Never throws—returns null if offline or unavailable so GPS flow stays resilient.
 */
export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });
    return formatPlacemark(results[0]);
  } catch {
    return null;
  }
}

async function ensureForegroundLocationReady(): Promise<void> {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) {
    throw new Error(
      "Location services are turned off. Please enable GPS on your device and try again.",
    );
  }

  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error(
      "Location permission was denied. Please allow location access for Rider Buddy in your settings.",
    );
  }
}

/**
 * Used by Rider SOS (`consults.tsx`) for high-accuracy breakdown pin + readable street name.
 */
export async function getCurrentBreakdownLocation(): Promise<BreakdownLocation> {
  await ensureForegroundLocationReady();

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const { latitude, longitude, accuracy } = position.coords;
  const formattedAddress = await reverseGeocodeCoordinates(latitude, longitude);

  return {
    latitude,
    longitude,
    accuracy: accuracy ?? 0,
    formattedAddress,
  };
}

/**
 * Used by Mechanic Mode ("Go Online Now") to broadcast live GPS to PATCH /api/mechanic/availability.
 * Falls back to last known fix if fresh GPS lock is slow indoors.
 */
export async function getCurrentMechanicLocation(): Promise<MechanicLocation> {
  await ensureForegroundLocationReady();

  let position: Location.LocationObject | null = null;

  try {
    position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
  } catch {
    position = await Location.getLastKnownPositionAsync({
      maxAge: 5 * 60 * 1000, // accept up to 5-min cached fix as fallback
    });
  }

  if (!position) {
    throw new Error(
      "Unable to get a GPS lock right now. Try moving near a window or outdoors and tap Go Online again.",
    );
  }

  const { latitude, longitude, accuracy } = position.coords;
  const formattedAddress = await reverseGeocodeCoordinates(latitude, longitude);

  return {
    latitude,
    longitude,
    accuracy: accuracy ?? null,
    formattedAddress,
  };
}
