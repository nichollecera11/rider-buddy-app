import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import api from "../../api/client";
import { ltoApi } from "../../api/lto";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import MechanicReviewsSheet, {
  type ReviewSheetMechanic,
} from "../../components/MechanicReviewsSheet";
import RiderBuddyMap, { type MapMarker } from "../../components/RiderBuddyMap";
import { DEFAULT_MAP_CENTER, type MapCoordinates } from "../../config/maps";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { styles } from "../../styles/home.styles";
import type { LtoComplianceRecord } from "../../types/lto";
import { reverseGeocodeCoordinates } from "../../utils/location";
import {
  getLtoBadgeInfo,
  getLtoTonePalette,
  type LtoBadgeTone,
} from "../../utils/ltoStatus";
import { formatDistance, haversineDistanceKm } from "../../utils/routing";

type Motorcycle = {
  id: number;
  brand?: { name?: string } | null;
  model?: string | null;
  year_model?: string | number | null;
  engine_capacity?: string | number | null;
  plate_number?: string | null;
  is_main?: boolean | number;
};

type Mechanic = {
  id: number;
  user_id?: number;
  name?: string;
  shop_name?: string | null;
  specialization?: string | null;
  years_experience?: number | null;
  diagnostic_fee_base?: string | number | null;
  is_available?: boolean | number;
  is_verified?: boolean | number;
  is_24_7?: boolean | number;
  offers_towing?: boolean | number;
  offers_vulcanizing?: boolean | number;
  offers_mobile_rescue?: boolean | number;
  latitude?: number | string | null;
  longitude?: number | string | null;
  rating?: number | string | null;
  reviews_count?: number | null;
};

type HomeLtoAlert = {
  tone: LtoBadgeTone;
  icon: "alert-circle" | "warning" | "document-text-outline";
  title: string;
  subtitle: string;
  targetMotorcycleId: number | null;
  openAllVault: boolean;
};

type MapFilterId = "all" | "vulcanizing" | "towing" | "24_7";

const MAP_FILTERS: ReadonlyArray<{
  id: MapFilterId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: "all", label: "All", icon: "grid-outline" },
  { id: "vulcanizing", label: "Vulcanizing", icon: "disc-outline" },
  { id: "towing", label: "Towing", icon: "car-outline" },
  { id: "24_7", label: "24/7", icon: "time-outline" },
];

function isTruthyFlag(value: boolean | number | null | undefined): boolean {
  return value === true || value === 1;
}

function isVulcanizingMechanic(mechanic: Mechanic): boolean {
  if (isTruthyFlag(mechanic.offers_vulcanizing)) return true;
  const spec = (mechanic.specialization ?? "").toLowerCase();
  return (
    spec.includes("vulcan") ||
    spec.includes("tire") ||
    spec.includes("tyre") ||
    spec.includes("flat")
  );
}

function offersMobileRescue(mechanic: Mechanic): boolean {
  if (
    mechanic.offers_mobile_rescue === undefined ||
    mechanic.offers_mobile_rescue === null
  ) {
    return true;
  }
  return isTruthyFlag(mechanic.offers_mobile_rescue);
}

function matchesMapFilter(mechanic: Mechanic, filter: MapFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "vulcanizing") return isVulcanizingMechanic(mechanic);
  if (filter === "towing") return isTruthyFlag(mechanic.offers_towing);
  if (filter === "24_7") return isTruthyFlag(mechanic.is_24_7);
  return true;
}

function parseCoord(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function getBikeDisplayName(bike: Motorcycle): string {
  return (
    `${bike.brand?.name ?? ""} ${bike.model ?? ""}`.trim() ||
    bike.plate_number ||
    "Your motorcycle"
  );
}

export default function HomeScreen() {
  const { unreadCount } = useNotifications();
  const { user, mechanicProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [ltoByBike, setLtoByBike] = useState<
    Record<number, LtoComplianceRecord>
  >({});
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [selectedMotorcycleId, setSelectedMotorcycleId] = useState<
    number | null
  >(null);
  const [selectedMechanicId, setSelectedMechanicId] = useState<number | null>(
    null,
  );
  const [activeFilter, setActiveFilter] = useState<MapFilterId>("all");

  const [riderCoords, setRiderCoords] = useState<MapCoordinates | null>(null);
  const [locationLabel, setLocationLabel] = useState("Locating you...");
  const [locating, setLocating] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);

  const [loadingGarage, setLoadingGarage] = useState(true);
  const [loadingMechanics, setLoadingMechanics] = useState(true);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [reviewMechanic, setReviewMechanic] =
    useState<ReviewSheetMechanic | null>(null);
  const hasLoadedGarageRef = useRef(false);

  const formatRatingLabel = (
    rating: number | string | null | undefined,
    count: number | null | undefined,
  ): { score: string; countText: string } => {
    const num = Number(rating);
    const hasScore = Number.isFinite(num) && num > 0;
    const total = Number(count ?? 0);
    return {
      score: hasScore ? num.toFixed(1) : "New",
      countText: total > 0 ? `(${total})` : "Reviews",
    };
  };

  const fetchRiderLocation = useCallback(async (promptPermission: boolean) => {
    setLocating(true);
    try {
      const servicesOn = await Location.hasServicesEnabledAsync();
      if (!servicesOn) {
        setLocationLabel("Tap to enable GPS");
        return;
      }

      const perm = promptPermission
        ? await Location.requestForegroundPermissionsAsync()
        : await Location.getForegroundPermissionsAsync();

      if (perm.status !== "granted") {
        setLocationLabel("Tap to allow GPS");
        return;
      }

      // Snap fast with cached fix first, then refine
      const cached = await Location.getLastKnownPositionAsync({
        maxAge: 5 * 60 * 1000,
      });
      if (cached) {
        const fastCoords = {
          latitude: cached.coords.latitude,
          longitude: cached.coords.longitude,
        };
        setRiderCoords(fastCoords);
        const fastAddress = await reverseGeocodeCoordinates(
          fastCoords.latitude,
          fastCoords.longitude,
        );
        if (fastAddress) setLocationLabel(fastAddress);
      }

      const fresh = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = {
        latitude: fresh.coords.latitude,
        longitude: fresh.coords.longitude,
      };
      setRiderCoords(coords);

      const address = await reverseGeocodeCoordinates(
        coords.latitude,
        coords.longitude,
      );
      setLocationLabel(address || "Current GPS Location");
    } catch {
      setLocationLabel((prev) =>
        prev === "Locating you..." ? "Tap to refresh GPS" : prev,
      );
    } finally {
      setLocating(false);
    }
  }, []);

  useEffect(() => {
    void fetchRiderLocation(true);
  }, [fetchRiderLocation]);

  // Load mechanics on mount
  useEffect(() => {
    let isMounted = true;

    async function loadMechanics() {
      try {
        const response = (await api.get("/mechanics", { params: { page: 1 } }))
          .data;
        if (!isMounted) return;
        const items: Mechanic[] = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];
        setMechanics(items);
      } catch (error) {
        console.error("Unable to load mechanics:", error);
      } finally {
        if (isMounted) {
          setLoadingMechanics(false);
        }
      }
    }

    void loadMechanics();
    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh garage motorcycles + LTO compliance status whenever Home gains focus
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadGarageAndLto() {
        if (!hasLoadedGarageRef.current) {
          setLoadingGarage(true);
        }

        try {
          const [garageResult, ltoResult] = await Promise.allSettled([
            api.get("/user-motorcycles"),
            ltoApi.listAll(),
          ]);

          if (!isActive) return;

          if (garageResult.status === "fulfilled") {
            const response = garageResult.value.data;
            const items: Motorcycle[] = Array.isArray(response.data)
              ? response.data
              : [];
            setMotorcycles(items);

            setSelectedMotorcycleId((currentId) => {
              if (currentId && items.some((m) => m.id === currentId)) {
                return currentId;
              }
              const mainBike = items.find(
                (m) => m.is_main === true || m.is_main === 1,
              );
              return mainBike?.id ?? items[0]?.id ?? null;
            });
          }

          if (ltoResult.status === "fulfilled") {
            const latestMap: Record<number, LtoComplianceRecord> = {};
            for (const rec of ltoResult.value) {
              if (!latestMap[rec.user_motorcycle_id]) {
                latestMap[rec.user_motorcycle_id] = rec;
              }
            }
            setLtoByBike(latestMap);
          }
        } catch (error) {
          console.error("Unable to load garage or LTO status:", error);
        } finally {
          if (isActive) {
            hasLoadedGarageRef.current = true;
            setLoadingGarage(false);
          }
        }
      }

      void loadGarageAndLto();
      return () => {
        isActive = false;
      };
    }, []),
  );

  const selectedMotorcycle = motorcycles.find(
    (m) => m.id === selectedMotorcycleId,
  );

  // Compute the single most urgent LTO Multa Protection alert (hidden when all bikes are compliant)
  const ltoAlert = useMemo<HomeLtoAlert | null>(() => {
    if (loadingGarage || motorcycles.length === 0) return null;

    type UrgentCandidate = {
      priority: number;
      daysLeft: number;
      bike: Motorcycle;
      badge: ReturnType<typeof getLtoBadgeInfo>;
      record: LtoComplianceRecord;
    };

    const urgent: UrgentCandidate[] = [];

    for (const bike of motorcycles) {
      const record = ltoByBike[bike.id];
      if (!record) continue;

      const badge = getLtoBadgeInfo(record);

      if (badge.daysLeft !== null && badge.daysLeft < 0) {
        urgent.push({
          priority: 1,
          daysLeft: badge.daysLeft,
          bike,
          badge,
          record,
        });
      } else if (record.status === "rejected") {
        urgent.push({
          priority: 2,
          daysLeft: badge.daysLeft ?? 999,
          bike,
          badge,
          record,
        });
      } else if (badge.daysLeft !== null && badge.daysLeft <= 30) {
        urgent.push({
          priority: 3,
          daysLeft: badge.daysLeft,
          bike,
          badge,
          record,
        });
      }
    }

    if (urgent.length > 0) {
      urgent.sort((a, b) =>
        a.priority !== b.priority
          ? a.priority - b.priority
          : a.daysLeft - b.daysLeft,
      );

      const top = urgent[0];
      const bikeLabel = getBikeDisplayName(top.bike);
      const extraCount = urgent.length - 1;
      const extraSuffix =
        extraCount > 0
          ? ` (+${extraCount} more bike${extraCount > 1 ? "s" : ""})`
          : "";

      if (top.priority === 1) {
        const overdue = Math.abs(top.daysLeft);
        return {
          tone: "danger",
          icon: "alert-circle",
          title: `Multa Alert: LTO Expired (${overdue}d ago)`,
          subtitle: `${bikeLabel}${extraSuffix} — Tap to renew & upload OR/CR`,
          targetMotorcycleId: top.bike.id,
          openAllVault: extraCount > 0,
        };
      }

      if (top.priority === 2) {
        return {
          tone: "danger",
          icon: "alert-circle",
          title: "OR/CR Rejected — Action Needed",
          subtitle: `${bikeLabel}${extraSuffix} — Tap to review reason & resubmit`,
          targetMotorcycleId: top.bike.id,
          openAllVault: extraCount > 0,
        };
      }

      return {
        tone: "warning",
        icon: "warning",
        title:
          top.daysLeft === 0
            ? "LTO Registration Expires Today"
            : `LTO Renewal Due in ${top.daysLeft}d`,
        subtitle: `${bikeLabel}${extraSuffix} — Renew early to avoid LTO penalties`,
        targetMotorcycleId: top.bike.id,
        openAllVault: extraCount > 0,
      };
    }

    // No expired/rejected/expiring bikes; prompt only if the currently selected bike has no OR/CR yet
    if (selectedMotorcycle && !ltoByBike[selectedMotorcycle.id]) {
      return {
        tone: "missing",
        icon: "document-text-outline",
        title: "No OR/CR Uploaded Yet",
        subtitle: `${getBikeDisplayName(selectedMotorcycle)} — Upload OR/CR for Multa Protection`,
        targetMotorcycleId: selectedMotorcycle.id,
        openAllVault: false,
      };
    }

    return null;
  }, [loadingGarage, motorcycles, ltoByBike, selectedMotorcycle]);

  const ltoAlertPalette = ltoAlert
    ? getLtoTonePalette(ltoAlert.tone, "light")
    : null;

  const handleOpenLtoAlert = () => {
    if (!ltoAlert) return;
    if (ltoAlert.openAllVault || !ltoAlert.targetMotorcycleId) {
      router.push("/lto-documents");
      return;
    }
    router.push({
      pathname: "/motorcycle/[id]",
      params: { id: String(ltoAlert.targetMotorcycleId) },
    });
  };

  // Exclude own mechanic profile in dual-mode and sort by nearest when GPS is ready
  const sortedMechanics = useMemo(() => {
    const filtered = mechanics.filter(
      (m) => !(mechanicProfile?.id && m.id === mechanicProfile.id),
    );

    if (!riderCoords) return filtered;

    return [...filtered].sort((a, b) => {
      const aLat = parseCoord(a.latitude);
      const aLng = parseCoord(a.longitude);
      const bLat = parseCoord(b.latitude);
      const bLng = parseCoord(b.longitude);

      const distA =
        aLat !== null && aLng !== null
          ? haversineDistanceKm(riderCoords, {
              latitude: aLat,
              longitude: aLng,
            })
          : Number.POSITIVE_INFINITY;
      const distB =
        bLat !== null && bLng !== null
          ? haversineDistanceKm(riderCoords, {
              latitude: bLat,
              longitude: bLng,
            })
          : Number.POSITIVE_INFINITY;

      return distA - distB;
    });
  }, [mechanics, mechanicProfile?.id, riderCoords]);

  const filterCounts = useMemo<Record<MapFilterId, number>>(
    () => ({
      all: sortedMechanics.length,
      vulcanizing: sortedMechanics.filter((m) =>
        matchesMapFilter(m, "vulcanizing"),
      ).length,
      towing: sortedMechanics.filter((m) => matchesMapFilter(m, "towing"))
        .length,
      "24_7": sortedMechanics.filter((m) => matchesMapFilter(m, "24_7")).length,
    }),
    [sortedMechanics],
  );

  const visibleMechanics = useMemo(
    () => sortedMechanics.filter((m) => matchesMapFilter(m, activeFilter)),
    [sortedMechanics, activeFilter],
  );

  const availableMechanicsCount = useMemo(
    () => visibleMechanics.filter((m) => isTruthyFlag(m.is_available)).length,
    [visibleMechanics],
  );

  const selectedMechanic = useMemo(
    () => visibleMechanics.find((m) => m.id === selectedMechanicId) ?? null,
    [visibleMechanics, selectedMechanicId],
  );

  const handleSelectFilter = (filterId: MapFilterId) => {
    setActiveFilter(filterId);
    setSelectedMechanicId(null);
  };

  const activeFilterMeta =
    MAP_FILTERS.find((f) => f.id === activeFilter) ?? MAP_FILTERS[0];

  const sectionTitleText =
    activeFilter === "all"
      ? "Mechanics near you"
      : activeFilter === "24_7"
        ? "24/7 mechanics near you"
        : `${activeFilterMeta.label} near you`;

  const formatPeso = (amount: string | number | null | undefined): string => {
    if (amount === null || amount === undefined || amount === "") {
      return "Fee TBD";
    }
    const value = Number(amount);
    if (!Number.isFinite(value)) return "Fee TBD";
    return `₱${value.toLocaleString("en-PH", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  };

  const getDistanceLabel = useCallback(
    (mechanic: Mechanic): string | null => {
      if (!riderCoords) return null;
      const lat = parseCoord(mechanic.latitude);
      const lng = parseCoord(mechanic.longitude);
      if (lat === null || lng === null) return null;
      return formatDistance(
        haversineDistanceKm(riderCoords, { latitude: lat, longitude: lng }),
      );
    },
    [riderCoords],
  );

  const openDirectionsToShop = useCallback((mechanic: Mechanic) => {
    const lat = parseCoord(mechanic.latitude);
    const lng = parseCoord(mechanic.longitude);
    if (lat === null || lng === null) {
      Alert.alert(
        "Location Unavailable",
        "This shop hasn't pinned its GPS coordinates yet.",
      );
      return;
    }

    const label = encodeURIComponent(
      mechanic.shop_name || mechanic.name || "Shop Location",
    );
    const googleUrl =
      Platform.OS === "ios"
        ? `https://maps.apple.com/?daddr=${lat},${lng}&q=${label}`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    const wazeUrl = `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;

    Alert.alert(
      "Navigate to Shop",
      `Open directions to ${mechanic.shop_name || mechanic.name || "this shop"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Google Maps",
          onPress: () => {
            void Linking.openURL(googleUrl);
          },
        },
        {
          text: "Waze",
          onPress: () => {
            void Linking.openURL(wazeUrl);
          },
        },
      ],
    );
  }, []);

  const mapMarkers = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [];

    if (riderCoords) {
      markers.push({
        id: "rider-self",
        latitude: riderCoords.latitude,
        longitude: riderCoords.longitude,
        title: user?.name ? `${user.name} (You)` : "Your Location",
        subtitle: locationLabel,
        kind: "user",
      });
    }

    for (const mechanic of visibleMechanics) {
      const isAvailable = isTruthyFlag(mechanic.is_available);
      const lat = parseCoord(mechanic.latitude);
      const lng = parseCoord(mechanic.longitude);

      if (!isAvailable || lat === null || lng === null) continue;

      const dist = getDistanceLabel(mechanic);
      const isVulc = isVulcanizingMechanic(mechanic);
      const isMobile = offersMobileRescue(mechanic);

      markers.push({
        id: `mechanic-${mechanic.id}`,
        latitude: lat,
        longitude: lng,
        title: mechanic.shop_name || mechanic.name || "Verified Mechanic",
        subtitle: [
          isVulc
            ? "Vulcanizing"
            : mechanic.specialization || "Roadside Mechanic",
          isMobile ? "Mobile Rescue" : "Walk-In Only",
          dist ? `${dist} away` : null,
        ]
          .filter(Boolean)
          .join(" • "),
        kind: isVulc ? "vulcanizing" : "mechanic",
        selected: mechanic.id === selectedMechanicId,
      });
    }

    return markers;
  }, [
    riderCoords,
    user?.name,
    locationLabel,
    visibleMechanics,
    selectedMechanicId,
    getDistanceLabel,
  ]);

  const handleMarkerPress = (markerId: string) => {
    if (!markerId.startsWith("mechanic-")) return;
    const id = Number(markerId.replace("mechanic-", ""));
    if (Number.isFinite(id)) {
      setSelectedMechanicId(id);
    }
  };

  const switchMotorcycle = () => {
    if (motorcycles.length < 2) {
      router.push("/garage");
      return;
    }
    const idx = motorcycles.findIndex((m) => m.id === selectedMotorcycleId);
    setSelectedMotorcycleId(motorcycles[(idx + 1) % motorcycles.length].id);
  };

  const topOffset = Math.max(insets.top + 8, 16);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top Live Interactive Map Canvas */}
      <View
        style={[styles.mapSection, mapExpanded && styles.mapSectionExpanded]}
      >
        <RiderBuddyMap
          fullBleed
          center={riderCoords ?? DEFAULT_MAP_CENTER}
          zoom={15}
          recenterBottomOffset={34}
          markers={mapMarkers}
          onMarkerPress={handleMarkerPress}
        />

        {/* Floating inDrive-style Top Bar */}
        <View style={[styles.floatingTopBar, { top: topOffset }]}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            style={styles.floatingIconBtn}
            onPress={() => setSidebarVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="menu-outline" size={24} color={COLORS.textDark} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.locationPill}
            onPress={() => void fetchRiderLocation(true)}
            activeOpacity={0.85}
          >
            {locating ? (
              <ActivityIndicator size="small" color={COLORS.accentPurple} />
            ) : (
              <View style={styles.locationPillDot} />
            )}
            <View style={styles.locationPillTextWrap}>
              <Text style={styles.locationPillLabel}>YOUR LOCATION</Text>
              <Text style={styles.locationPillAddress} numberOfLines={1}>
                {locationLabel}
              </Text>
            </View>
            <Ionicons
              name="locate-outline"
              size={16}
              color={COLORS.accentPurple}
            />
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityLabel="Notifications"
            style={styles.floatingIconBtn}
            onPress={() => router.push("/notifications" as never)}
            activeOpacity={0.85}
          >
            <Ionicons
              name="notifications-outline"
              size={21}
              color={COLORS.textDark}
            />
            {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
          </TouchableOpacity>
        </View>

        {/* Floating Preview Card when Rider Taps a Mechanic Pin */}
        {selectedMechanic ? (
          <View style={styles.selectedMechanicToast}>
            <TouchableOpacity
              style={styles.selectedMechanicToastInfo}
              onPress={() => setReviewMechanic(selectedMechanic)}
              activeOpacity={0.8}
            >
              <Text style={styles.selectedMechanicToastName} numberOfLines={1}>
                {selectedMechanic.shop_name ||
                  selectedMechanic.name ||
                  "Mechanic"}
              </Text>
              <Text style={styles.selectedMechanicToastMeta} numberOfLines={1}>
                {[
                  isVulcanizingMechanic(selectedMechanic)
                    ? "Vulcanizing"
                    : null,
                  offersMobileRescue(selectedMechanic)
                    ? "Mobile Rescue"
                    : "Walk-In Only",
                  Number(selectedMechanic.rating) > 0
                    ? `★ ${Number(selectedMechanic.rating).toFixed(1)}`
                    : "★ New",
                  getDistanceLabel(selectedMechanic),
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.selectedMechanicToastBtn}
              onPress={() => {
                if (!offersMobileRescue(selectedMechanic)) {
                  openDirectionsToShop(selectedMechanic);
                  return;
                }
                const wantsTire =
                  activeFilter === "vulcanizing" ||
                  isVulcanizingMechanic(selectedMechanic);
                router.push({
                  pathname: "/(tabs)/consults",
                  params: wantsTire ? { preset: "tire" } : undefined,
                });
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.selectedMechanicToastBtnText}>
                {offersMobileRescue(selectedMechanic)
                  ? "Book SOS"
                  : "Directions"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.selectedMechanicCloseBtn}
              onPress={() => setSelectedMechanicId(null)}
              accessibilityLabel="Close mechanic preview"
            >
              <Ionicons name="close" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Bottom Map Badges (Online Mechanics + Expand Map Toggle) */}
        <View style={styles.mapBottomOverlay}>
          <View style={styles.nearbyBadge}>
            <View style={styles.nearbyDot} />
            <Text style={styles.nearbyBadgeText}>
              {loadingMechanics
                ? "Scanning nearby..."
                : activeFilter === "all"
                  ? `${availableMechanicsCount} mechanic${availableMechanicsCount === 1 ? "" : "s"} online`
                  : `${availableMechanicsCount} ${activeFilterMeta.label.toLowerCase()} online`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.expandMapBtn}
            onPress={() => setMapExpanded((prev) => !prev)}
            accessibilityLabel={mapExpanded ? "Collapse map" : "Expand map"}
            activeOpacity={0.85}
          >
            <Ionicons
              name={mapExpanded ? "contract-outline" : "expand-outline"}
              size={18}
              color={COLORS.accentPurple}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Curved Bottom Sheet */}
      <View
        style={[
          styles.sheetContainer,
          mapExpanded && styles.sheetContainerCollapsed,
        ]}
      >
        <TouchableOpacity
          style={styles.sheetHandleWrap}
          onPress={() => setMapExpanded((prev) => !prev)}
          activeOpacity={0.7}
        >
          <View style={styles.sheetHandle} />
        </TouchableOpacity>

        <ScrollView
          contentContainerStyle={styles.sheetScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Main Angkas / inDrive SOS Dispatch Bar */}
          <TouchableOpacity
            style={styles.sosBar}
            activeOpacity={0.88}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/consults",
                params:
                  activeFilter === "vulcanizing"
                    ? { preset: "tire" }
                    : activeFilter === "towing"
                      ? { preset: "tow" }
                      : undefined,
              })
            }
          >
            <View style={styles.sosBarLeft}>
              <View style={styles.sosIconCircle}>
                <Ionicons name="flash" size={22} color={COLORS.darkBg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sosBarEyebrow}>ROADSIDE ASSISTANCE</Text>
                <Text style={styles.sosBarTitle}>Need a mechanic now?</Text>
              </View>
            </View>
            <View style={styles.sosBarArrow}>
              <Ionicons name="arrow-forward" size={18} color={COLORS.primary} />
            </View>
          </TouchableOpacity>

          {/* Compact Motorcycle Strip */}
          <View style={styles.bikeStrip}>
            <View style={styles.bikeStripLeft}>
              <View style={styles.bikeIconBox}>
                <Ionicons
                  name="bicycle-outline"
                  size={20}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bikeStripTitle} numberOfLines={1}>
                  {loadingGarage
                    ? "Loading your bike..."
                    : selectedMotorcycle
                      ? `${selectedMotorcycle.brand?.name ?? "Motorcycle"} ${selectedMotorcycle.model ?? ""}`.trim()
                      : "No motorcycle added"}
                </Text>
                <Text style={styles.bikeStripSubtitle} numberOfLines={1}>
                  {selectedMotorcycle
                    ? [
                        selectedMotorcycle.plate_number,
                        selectedMotorcycle.engine_capacity
                          ? `${selectedMotorcycle.engine_capacity}cc`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" • ") || "Ready for dispatch"
                    : "Tap Garage to register your bike"}
                </Text>
              </View>
            </View>

            <View style={styles.bikeStripActions}>
              <TouchableOpacity
                style={styles.bikeMiniBtn}
                onPress={switchMotorcycle}
                disabled={loadingGarage}
              >
                <Text style={styles.bikeMiniBtnText}>
                  {motorcycles.length > 1 ? "Switch" : "Garage"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Conditional Multa Protection / LTO Alert Strip */}
          {ltoAlert && ltoAlertPalette ? (
            <TouchableOpacity
              style={[
                styles.ltoAlertStrip,
                {
                  backgroundColor: ltoAlertPalette.bg,
                  borderColor: ltoAlertPalette.border,
                },
              ]}
              activeOpacity={0.85}
              onPress={handleOpenLtoAlert}
            >
              <View
                style={[
                  styles.ltoAlertIconBox,
                  { backgroundColor: "rgba(255, 255, 255, 0.72)" },
                ]}
              >
                <Ionicons
                  name={ltoAlert.icon}
                  size={18}
                  color={ltoAlertPalette.text}
                />
              </View>

              <View style={styles.ltoAlertBody}>
                <Text
                  style={[
                    styles.ltoAlertTitle,
                    { color: ltoAlertPalette.text },
                  ]}
                  numberOfLines={1}
                >
                  {ltoAlert.title}
                </Text>
                <Text style={styles.ltoAlertSubtitle} numberOfLines={1}>
                  {ltoAlert.subtitle}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={16}
                color={ltoAlertPalette.text}
              />
            </TouchableOpacity>
          ) : null}

          {/* Live Map & Nearby Mechanics Filter Chips */}
          <View style={styles.filterRowWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScrollContent}
            >
              {MAP_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                const count = filterCounts[filter.id];

                return (
                  <TouchableOpacity
                    key={filter.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    style={[
                      styles.filterChip,
                      isActive && styles.filterChipActive,
                    ]}
                    activeOpacity={0.82}
                    onPress={() => handleSelectFilter(filter.id)}
                  >
                    <Ionicons
                      name={filter.icon}
                      size={15}
                      color={isActive ? COLORS.primary : COLORS.accentPurple}
                    />
                    <Text
                      style={[
                        styles.filterChipLabel,
                        isActive && styles.filterChipLabelActive,
                      ]}
                    >
                      {filter.label}
                    </Text>
                    {!loadingMechanics ? (
                      <View
                        style={[
                          styles.filterCountBadge,
                          isActive && styles.filterCountBadgeActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterCountText,
                            isActive && styles.filterCountTextActive,
                          ]}
                        >
                          {count}
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Nearby Mechanics Strip (Tapping selects their pin on the map) */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>TAP TO LOCATE ON MAP</Text>
              <Text style={styles.sectionTitle}>{sectionTitleText}</Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/consults")}>
              <Text style={styles.sectionLink}>See all</Text>
            </TouchableOpacity>
          </View>

          {loadingMechanics ? (
            <View style={styles.emptyMechanicsCard}>
              <ActivityIndicator size="small" color={COLORS.accentPurple} />
              <Text style={styles.emptyMechanicsText}>
                Finding mechanics nearby...
              </Text>
            </View>
          ) : visibleMechanics.length === 0 ? (
            <View style={styles.emptyMechanicsCard}>
              <Ionicons
                name={activeFilterMeta.icon}
                size={24}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyMechanicsText}>
                {activeFilter === "all"
                  ? "No mechanics available right now."
                  : `No ${activeFilterMeta.label.toLowerCase()} providers nearby right now.`}
              </Text>
              {activeFilter !== "all" ? (
                <TouchableOpacity
                  style={styles.emptyFilterResetBtn}
                  activeOpacity={0.85}
                  onPress={() => handleSelectFilter("all")}
                >
                  <Text style={styles.emptyFilterResetText}>
                    Show all mechanics
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mechanicCarousel}
            >
              {visibleMechanics.map((mechanic) => {
                const isAvailable = isTruthyFlag(mechanic.is_available);
                const isVerified = isTruthyFlag(mechanic.is_verified);
                const isSelected = mechanic.id === selectedMechanicId;
                const distLabel = getDistanceLabel(mechanic);

                return (
                  <TouchableOpacity
                    key={mechanic.id}
                    activeOpacity={0.85}
                    style={[
                      styles.mechanicCard,
                      isSelected && styles.mechanicCardSelected,
                    ]}
                    onPress={() =>
                      setSelectedMechanicId(isSelected ? null : mechanic.id)
                    }
                  >
                    <View style={styles.mechanicCardTop}>
                      <View style={styles.mechanicAvatar}>
                        <Ionicons
                          name="construct-outline"
                          size={19}
                          color={COLORS.accentPurple}
                        />
                        {isAvailable ? <View style={styles.onlineDot} /> : null}
                      </View>

                      <View style={styles.mechanicFeePill}>
                        <Text style={styles.mechanicFeeText}>
                          {formatPeso(mechanic.diagnostic_fee_base)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.mechanicNameRow}>
                      <Text style={styles.mechanicName} numberOfLines={1}>
                        {mechanic.shop_name || mechanic.name || "Mechanic"}
                      </Text>
                      {isVerified ? (
                        <Ionicons
                          name="shield-checkmark"
                          size={14}
                          color={COLORS.success}
                        />
                      ) : null}
                    </View>

                    <Text style={styles.mechanicSpec} numberOfLines={1}>
                      {mechanic.specialization || "General motorcycle mechanic"}
                    </Text>
                    {(() => {
                      const { score, countText } = formatRatingLabel(
                        mechanic.rating,
                        mechanic.reviews_count,
                      );
                      return (
                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.mechanicRatingPill}
                          onPress={(event) => {
                            event.stopPropagation();
                            setReviewMechanic(mechanic);
                          }}
                        >
                          <Ionicons
                            name="star"
                            size={12}
                            color={COLORS.primary}
                          />
                          <Text style={styles.mechanicRatingText}>{score}</Text>
                          <Text style={styles.mechanicRatingCount}>
                            {countText}
                          </Text>
                        </TouchableOpacity>
                      );
                    })()}
                    <View style={styles.mechanicMetaRow}>
                      <Text style={styles.mechanicDistanceText}>
                        {distLabel ? `${distLabel} away` : "Location hidden"}
                      </Text>
                      <Text
                        style={[
                          styles.mechanicStatusText,
                          !isAvailable && styles.mechanicStatusOffline,
                        ]}
                      >
                        {isAvailable ? "Online" : "Offline"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </ScrollView>
      </View>
      <MechanicReviewsSheet
        visible={Boolean(reviewMechanic)}
        mechanic={reviewMechanic}
        onClose={() => setReviewMechanic(null)}
      />

      {/* Dual-Mode Sidebar Drawer */}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </View>
  );
}
