import { MAP_CONFIG, type MapCoordinates } from "../config/maps";

export interface RouteResult {
  distanceKm: number;
  durationMinutes: number;
  coordinates: MapCoordinates[];
  isEstimate: boolean;
}

const EARTH_RADIUS_KM = 6371;
const ROAD_DETOUR_FACTOR = 1.3;
const FALLBACK_AVG_SPEED_KMH = 28; // Typical urban motorcycle speed

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  origin: MapCoordinates,
  destination: MapCoordinates,
): number {
  const dLat = toRadians(destination.latitude - origin.latitude);
  const dLng = toRadians(destination.longitude - origin.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(origin.latitude)) *
      Math.cos(toRadians(destination.latitude)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistance(distanceKm: number): string {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return "--";
  if (distanceKm < 1) {
    return `${Math.max(50, Math.round(distanceKm * 1000))} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export function formatEta(durationMinutes: number): string {
  if (!Number.isFinite(durationMinutes) || durationMinutes < 0) return "--";
  const rounded = Math.max(1, Math.round(durationMinutes));
  if (rounded < 60) {
    return `${rounded} min`;
  }
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  return mins === 0 ? `${hours} hr` : `${hours} hr ${mins} min`;
}

function buildFallbackRoute(
  origin: MapCoordinates,
  destination: MapCoordinates,
): RouteResult {
  const straightKm = haversineDistanceKm(origin, destination);
  const estimatedRoadKm = straightKm * ROAD_DETOUR_FACTOR;
  const estimatedMinutes = Math.max(
    1,
    (estimatedRoadKm / FALLBACK_AVG_SPEED_KMH) * 60,
  );

  return {
    distanceKm: estimatedRoadKm,
    durationMinutes: estimatedMinutes,
    coordinates: [origin, destination],
    isEstimate: true,
  };
}

/**
 * Fetches a road-following route + ETA from OSRM (or whatever commercial router
 * is set in MAP_CONFIG.routingBaseUrl). Falls back cleanly if the server is slow/offline.
 */
export async function getRoadRoute(
  origin: MapCoordinates,
  destination: MapCoordinates,
  externalSignal?: AbortSignal,
): Promise<RouteResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort);

  try {
    // OSRM expects longitude,latitude order
    const coords = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;
    const url = `${MAP_CONFIG.routingBaseUrl}/route/v1/driving/${coords}?overview=full&geometries=geojson`;

    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return buildFallbackRoute(origin, destination);
    }

    const json = await response.json();
    const route = json?.routes?.[0];
    const rawCoords: unknown = route?.geometry?.coordinates;

    if (!route || !Array.isArray(rawCoords) || rawCoords.length < 2) {
      return buildFallbackRoute(origin, destination);
    }

    const coordinates: MapCoordinates[] = rawCoords
      .filter(
        (pair): pair is [number, number] =>
          Array.isArray(pair) &&
          pair.length >= 2 &&
          Number.isFinite(pair[0]) &&
          Number.isFinite(pair[1]),
      )
      .map(([lng, lat]) => ({ latitude: lat, longitude: lng }));

    if (coordinates.length < 2) {
      return buildFallbackRoute(origin, destination);
    }

    return {
      distanceKm: Number(route.distance ?? 0) / 1000,
      durationMinutes: Number(route.duration ?? 0) / 60,
      coordinates,
      isEstimate: false,
    };
  } catch (err: any) {
    if (externalSignal?.aborted) {
      throw err;
    }
    return buildFallbackRoute(origin, destination);
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
