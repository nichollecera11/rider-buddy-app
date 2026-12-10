import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import {
  DEFAULT_MAP_CENTER,
  MAP_CONFIG,
  type MapCoordinates,
} from "../config/maps";
import { COLORS } from "../constants/theme";
import { styles } from "../styles/riderBuddyMap.styles";

export type MapMarkerKind =
  | "user"
  | "rider"
  | "mechanic"
  | "vulcanizing"
  | "shop";

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  subtitle?: string;
  kind: MapMarkerKind;
  selected?: boolean;
}

export interface RouteBadgeInfo {
  distanceLabel: string;
  etaLabel: string;
  isEstimate?: boolean;
}

interface RiderBuddyMapProps {
  center?: MapCoordinates;
  zoom?: number;
  height?: number;
  fullBleed?: boolean;
  recenterBottomOffset?: number;
  markers?: MapMarker[];
  routeCoordinates?: MapCoordinates[];
  routeBadge?: RouteBadgeInfo | null;
  interactive?: boolean;
  onMarkerPress?: (markerId: string) => void;
  onMapPress?: (coords: MapCoordinates) => void;
}

function buildLeafletHtml(params: {
  tileUrl: string;
  tileAttribution: string;
  maxZoom: number;
  initialLat: number;
  initialLng: number;
  initialZoom: number;
  interactive: boolean;
}): string {
  const safeTileUrl = JSON.stringify(params.tileUrl);
  const safeAttribution = JSON.stringify(params.tileAttribution);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
  />
  <link
    rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"
  />
  <style>
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #F2EAF7;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .leaflet-control-attribution {
      font-size: 9px !important;
      background: rgba(255, 255, 255, 0.82) !important;
      padding: 1px 5px !important;
    }
    .rb-pin {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 9999px;
      box-shadow: 0 3px 8px rgba(40, 17, 55, 0.35);
      border: 2.5px solid #FFFFFF;
      font-weight: 800;
      font-size: 13px;
      transition: transform 0.15s ease;
    }
    .rb-pin-rider {
      width: 30px;
      height: 30px;
      background: #F44336;
      color: #FFFFFF;
    }
    .rb-pin-user-wrap {
      position: relative;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rb-pin-user-pulse {
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: rgba(76, 36, 107, 0.28);
      animation: rbPulse 1.8s ease-out infinite;
    }
    .rb-pin-user-core {
      width: 13px;
      height: 13px;
      border-radius: 9999px;
      background: #4C246B;
      border: 2.5px solid #FFD629;
      box-shadow: 0 2px 6px rgba(40, 17, 55, 0.45);
      z-index: 2;
    }
    @keyframes rbPulse {
      0% { transform: scale(0.75); opacity: 0.9; }
      100% { transform: scale(1.9); opacity: 0; }
    }
    .rb-pin-mechanic {
      width: 30px;
      height: 30px;
      background: #4C246B;
      color: #FFD629;
    }
    .rb-pin-mechanic-selected {
      width: 36px;
      height: 36px;
      background: #FFD629;
      color: #281137;
      border: 3px solid #281137;
    }
      .rb-pin-vulcanizing {
      width: 32px;
      height: 32px;
      background: #F59E0B;
      color: #281137;
      border: 2.5px solid #FFFFFF;
    }
    .rb-pin-vulcanizing-selected {
      width: 38px;
      height: 38px;
      background: #FFD629;
      color: #281137;
      border: 3px solid #281137;
    }
    .rb-pin-shop {
      width: 30px;
      height: 30px;
      background: #20A573;
      color: #FFFFFF;
    }
    .rb-popup-title {
      font-weight: 800;
      font-size: 13px;
      color: #18161B;
      margin-bottom: 2px;
    }
    .rb-popup-sub {
      font-size: 11px;
      color: #77717C;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    (function () {
      function post(payload) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }

      window.onerror = function (msg) {
        post({ type: "error", message: String(msg || "Map script error") });
      };

      var cdnScripts = [
        "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js",
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js",
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
      ];

      function escapeHtml(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function createMarkerIcon(kind, selected) {
        if (kind === "user") {
          return L.divIcon({
            className: "",
            html: '<div class="rb-pin-user-wrap"><div class="rb-pin-user-pulse"></div><div class="rb-pin-user-core"></div></div>',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -12]
          });
        }

        var tireSvg =
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="12" cy="12" r="9"></circle>' +
          '<circle cx="12" cy="12" r="3"></circle>' +
          '<line x1="12" y1="3" x2="12" y2="9"></line>' +
          '<line x1="12" y1="15" x2="12" y2="21"></line>' +
          '<line x1="3" y1="12" x2="9" y2="12"></line>' +
          '<line x1="15" y1="12" x2="21" y2="12"></line>' +
          '</svg>';

        var wrenchSvg =
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>' +
          '</svg>';

        var starSvg =
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">' +
          '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>' +
          '</svg>';

        var cls = "rb-pin ";
        var glyph = wrenchSvg;
        var size = 30;

        if (kind === "rider") {
          cls += "rb-pin-rider";
          glyph = "SOS";
        } else if (kind === "shop") {
          cls += "rb-pin-shop";
          glyph = "S";
        } else if (kind === "vulcanizing") {
          cls += selected ? "rb-pin-vulcanizing-selected" : "rb-pin-vulcanizing";
          glyph = tireSvg;
          size = selected ? 38 : 32;
        } else if (selected) {
          cls += "rb-pin-mechanic-selected";
          glyph = starSvg;
          size = 36;
        } else {
          cls += "rb-pin-mechanic";
          glyph = wrenchSvg;
        }

        return L.divIcon({
          className: "",
          html: '<div class="' + cls + '" style="' + (kind === "rider" ? "font-size:9px;" : "") + '">' + glyph + '</div>',
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          popupAnchor: [0, -(size / 2)]
        });
      }

      function bootMap() {
        try {
          var interactive = ${params.interactive ? "true" : "false"};
          var map = L.map("map", {
            zoomControl: false,
            dragging: interactive,
            touchZoom: interactive,
            scrollWheelZoom: interactive,
            doubleClickZoom: interactive,
            boxZoom: interactive
          }).setView([${params.initialLat}, ${params.initialLng}], ${params.initialZoom});

          L.tileLayer(${safeTileUrl}, {
            attribution: ${safeAttribution},
            maxZoom: ${params.maxZoom}
          }).addTo(map);

          var markerLayer = L.layerGroup().addTo(map);
          var routeLayer = L.layerGroup().addTo(map);
          var lastFitKey = "";

          function fitToData(markers, routeCoords, fallbackCenter, fallbackZoom) {
            var boundsPoints = [];
            for (var i = 0; i < markers.length; i++) {
              boundsPoints.push([markers[i].latitude, markers[i].longitude]);
            }
            for (var j = 0; j < routeCoords.length; j++) {
              boundsPoints.push([routeCoords[j].latitude, routeCoords[j].longitude]);
            }

            if (boundsPoints.length >= 2) {
              var bounds = L.latLngBounds(boundsPoints);
              map.fitBounds(bounds, { padding: [42, 42], maxZoom: 16, animate: true });
            } else if (boundsPoints.length === 1) {
              map.setView(boundsPoints[0], 15, { animate: true });
            } else if (fallbackCenter) {
              map.setView([fallbackCenter.latitude, fallbackCenter.longitude], fallbackZoom || 14, { animate: true });
            }
          }

          window.__lastPayload = null;

          window.__recenterRiderBuddyMap = function () {
            if (!window.__lastPayload) return;
            fitToData(
              window.__lastPayload.markers || [],
              window.__lastPayload.routeCoordinates || [],
              window.__lastPayload.center,
              window.__lastPayload.zoom
            );
          };

          window.__updateRiderBuddyMap = function (payload) {
            window.__lastPayload = payload;
            var markers = Array.isArray(payload.markers) ? payload.markers : [];
            var routeCoords = Array.isArray(payload.routeCoordinates) ? payload.routeCoordinates : [];

            markerLayer.clearLayers();
            routeLayer.clearLayers();

            if (routeCoords.length >= 2) {
              var latLngs = routeCoords.map(function (c) {
                return [c.latitude, c.longitude];
              });
              L.polyline(latLngs, {
                color: "#FFFFFF",
                weight: 8,
                opacity: 0.9,
                lineCap: "round",
                lineJoin: "round"
              }).addTo(routeLayer);
              L.polyline(latLngs, {
                color: "#4C246B",
                weight: 4.5,
                opacity: 0.95,
                lineCap: "round",
                lineJoin: "round"
              }).addTo(routeLayer);
            }

            markers.forEach(function (m) {
              var marker = L.marker([m.latitude, m.longitude], {
                icon: createMarkerIcon(m.kind, Boolean(m.selected)),
                zIndexOffset: m.selected ? 1000 : m.kind === "rider" || m.kind === "user" ? 800 : 100
              });

              var popupHtml = '<div class="rb-popup-title">' + escapeHtml(m.title) + '</div>';
              if (m.subtitle) {
                popupHtml += '<div class="rb-popup-sub">' + escapeHtml(m.subtitle) + '</div>';
              }
              marker.bindPopup(popupHtml);

              marker.on("click", function () {
                post({ type: "markerPress", id: m.id });
              });

              marker.addTo(markerLayer);
            });

            var fitKey = JSON.stringify({
              m: markers.map(function (x) {
                return [x.id, Number(x.latitude).toFixed(4), Number(x.longitude).toFixed(4)];
              }),
              r: routeCoords.length >= 2
                ? [
                    Number(routeCoords[0].latitude).toFixed(4),
                    Number(routeCoords[0].longitude).toFixed(4),
                    Number(routeCoords[routeCoords.length - 1].latitude).toFixed(4),
                    Number(routeCoords[routeCoords.length - 1].longitude).toFixed(4)
                  ]
                : []
            });

            if (fitKey !== lastFitKey) {
              lastFitKey = fitKey;
              fitToData(markers, routeCoords, payload.center, payload.zoom);
            }
          };

          map.on("click", function (e) {
            if (e && e.latlng) {
              post({
                type: "mapPress",
                latitude: e.latlng.lat,
                longitude: e.latlng.lng
              });
            }
          });

          post({ type: "ready" });
        } catch (err) {
          post({
            type: "error",
            message: err && err.message ? err.message : "Failed to initialize map."
          });
        }
      }

      function loadLeaflet(index) {
        if (window.L) {
          bootMap();
          return;
        }
        if (index >= cdnScripts.length) {
          post({
            type: "error",
            message: "Unable to load map tiles. Check your internet connection."
          });
          return;
        }
        var script = document.createElement("script");
        script.src = cdnScripts[index];
        script.async = true;
        script.onload = function () {
          if (window.L) {
            bootMap();
          } else {
            loadLeaflet(index + 1);
          }
        };
        script.onerror = function () {
          loadLeaflet(index + 1);
        };
        document.body.appendChild(script);
      }

      loadLeaflet(0);
    })();
  </script>
</body>
</html>`;
}

export default function RiderBuddyMap({
  center = DEFAULT_MAP_CENTER,
  zoom = MAP_CONFIG.defaultZoom,
  height = 250,
  fullBleed = false,
  recenterBottomOffset = 26,
  markers = [],
  routeCoordinates = [],
  routeBadge = null,
  interactive = true,
  onMarkerPress,
  onMapPress,
}: RiderBuddyMapProps) {
  const webViewRef = useRef<WebView<{}>>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const initialCenterRef = useRef(center);
  const html = useMemo(
    () =>
      buildLeafletHtml({
        tileUrl: MAP_CONFIG.tileUrl,
        tileAttribution: MAP_CONFIG.tileAttribution,
        maxZoom: MAP_CONFIG.maxZoom,
        initialLat: initialCenterRef.current.latitude,
        initialLng: initialCenterRef.current.longitude,
        initialZoom: zoom,
        interactive,
      }),
    [interactive, zoom],
  );

  const pushUpdate = useCallback(() => {
    if (!mapReady || !webViewRef.current) return;
    const payload = JSON.stringify({
      markers,
      routeCoordinates,
      center,
      zoom,
    });
    webViewRef.current.injectJavaScript(
      `window.__updateRiderBuddyMap && window.__updateRiderBuddyMap(${payload}); true;`,
    );
  }, [center, mapReady, markers, routeCoordinates, zoom]);

  useEffect(() => {
    pushUpdate();
  }, [pushUpdate]);

  const handleRecenter = () => {
    webViewRef.current?.injectJavaScript(
      `window.__recenterRiderBuddyMap && window.__recenterRiderBuddyMap(); true;`,
    );
  };

  const handleRetry = () => {
    setMapError(null);
    setMapReady(false);
    setReloadKey((prev) => prev + 1);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === "ready") {
        setMapError(null);
        setMapReady(true);
      } else if (data?.type === "error") {
        setMapError(
          typeof data.message === "string"
            ? data.message
            : "Failed to load Rider Buddy map.",
        );
      } else if (data?.type === "markerPress" && typeof data.id === "string") {
        onMarkerPress?.(data.id);
      } else if (
        data?.type === "mapPress" &&
        Number.isFinite(data.latitude) &&
        Number.isFinite(data.longitude)
      ) {
        onMapPress?.({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch {
      // Ignore malformed WebView messages
    }
  };

  return (
    <View
      style={[styles.wrapper, fullBleed ? styles.wrapperFullBleed : { height }]}
    >
      <WebView<{}>
        key={reloadKey}
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html, baseUrl: "https://localhost" }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="compatibility"
        nestedScrollEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        onMessage={handleMessage}
        onError={() =>
          setMapError("WebView failed to load map. Check your connection.")
        }
      />

      {!mapReady ? (
        <View
          style={styles.loadingOverlay}
          pointerEvents={mapError ? "auto" : "none"}
        >
          {mapError ? (
            <>
              <Ionicons
                name="cloud-offline-outline"
                size={24}
                color={COLORS.accentPurple}
              />
              <Text style={styles.loadingText}>{mapError}</Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={handleRetry}
                activeOpacity={0.85}
              >
                <Text style={styles.retryBtnText}>Retry Map</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ActivityIndicator size="small" color={COLORS.accentPurple} />
              <Text style={styles.loadingText}>Loading Rider Buddy map...</Text>
            </>
          )}
        </View>
      ) : null}

      {routeBadge ? (
        <View style={styles.etaPill} pointerEvents="none">
          <Ionicons name="navigate" size={13} color={COLORS.primary} />
          <Text style={styles.etaPrimaryText}>
            {routeBadge.isEstimate
              ? `~${routeBadge.etaLabel}`
              : routeBadge.etaLabel}
          </Text>
          <Text style={styles.etaDivider}>{"\u2022"}</Text>
          <Text style={styles.etaSecondaryText}>
            {routeBadge.distanceLabel}
          </Text>
        </View>
      ) : null}

      {mapReady && interactive ? (
        <TouchableOpacity
          style={[styles.recenterBtn, { bottom: recenterBottomOffset }]}
          onPress={handleRecenter}
          accessibilityLabel="Recenter map"
          activeOpacity={0.85}
        >
          <Ionicons name="locate" size={18} color={COLORS.accentPurple} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
