export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

export const DEFAULT_MAP_CENTER: MapCoordinates = {
  latitude: 8.4542,
  longitude: 124.6319,
};

export const MAP_CONFIG = {
  tileUrl:
    process.env.EXPO_PUBLIC_MAP_TILE_URL ||
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  tileAttribution:
    process.env.EXPO_PUBLIC_MAP_TILE_ATTRIBUTION ||
    "&copy; OpenStreetMap contributors",
  maxZoom: 19,
  defaultZoom: 15,
  routingBaseUrl:
    process.env.EXPO_PUBLIC_ROUTING_BASE_URL ||
    "https://router.project-osrm.org",
} as const;

// export const MAP_CONFIG = {
//   tileUrl:
//     process.env.EXPO_PUBLIC_MAP_TILE_URL ||
//     "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
//   tileAttribution:
//     process.env.EXPO_PUBLIC_MAP_TILE_ATTRIBUTION ||
//     "&copy; OpenStreetMap contributors &copy; CARTO",
//   maxZoom: 19,
//   defaultZoom: 15,
//   routingBaseUrl:
//     process.env.EXPO_PUBLIC_ROUTING_BASE_URL ||
//     "https://router.project-osrm.org",
// } as const;
