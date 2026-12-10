import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import client from "../../api/client";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import MechanicReviewsSheet, {
  type ReviewSheetMechanic,
} from "../../components/MechanicReviewsSheet";
import RiderBuddyMap, {
  type MapMarker,
  type RouteBadgeInfo,
} from "../../components/RiderBuddyMap";
import { DEFAULT_MAP_CENTER, type MapCoordinates } from "../../config/maps";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { styles } from "../../styles/consults.styles";
import {
  getCurrentBreakdownLocation,
  reverseGeocodeCoordinates,
  type BreakdownLocation,
} from "../../utils/location";
import {
  formatDistance,
  formatEta,
  getRoadRoute,
  type RouteResult,
} from "../../utils/routing";

type Motorcycle = {
  id: number;
  model: string;
  brand?: {
    id: number;
    name: string;
  } | null;
  plate_number: string | null;
  fuel_type: string | null;
  is_main: number | boolean;
  is_active: number | boolean;
};

type GarageResponse = {
  message: string;
  count: number;
  data: Motorcycle[];
};

type Mechanic = {
  id: number;
  name: string;
  shop_name: string | null;
  address: string | null;
  specialization: string | null;
  years_experience: number;
  is_verified: boolean;
  is_available: boolean;
  diagnostic_fee_base: string | number;
  is_24_7: boolean;
  offers_towing: boolean;
  offers_vulcanizing?: boolean | number;
  offers_mobile_rescue?: boolean | number;
  rating?: number | string | null;
  reviews_count?: number | null;
  latitude: number | string | null;
  longitude: number | string | null;
};

type MechanicsResponse = {
  message: string;
  data: {
    data: Mechanic[];
    current_page: number;
    last_page: number;
    total: number;
  };
};

type SOSConsultation = {
  id: number;
  status: string;
  issue_description: string;
  mechanic_id: number;
  user_motorcycle_id: number;
  agreed_diagnostic_fee?: string | number;
};

type PaymentMethod = "cash" | "gcash" | "maya";

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: "cash", label: "Cash", sub: "Pay on-site", icon: "cash-outline" },
  { id: "gcash", label: "GCash", sub: "E-wallet", icon: "wallet-outline" },
  { id: "maya", label: "Maya", sub: "E-wallet", icon: "card-outline" },
];

const SYMPTOM_CHIPS: Array<{
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  summary: string;
}> = [
  {
    id: "flat_tire",
    label: "Flat Tire",
    icon: "disc-outline",
    summary: "Flat tire / puncture — needs roadside vulcanizing or tube fix",
  },
  {
    id: "wont_start",
    label: "Won't Start",
    icon: "power-outline",
    summary: "Engine cranks or clicks but won't start",
  },
  {
    id: "dead_battery",
    label: "Dead Battery",
    icon: "battery-dead-outline",
    summary: "Battery appears dead — needs jumpstart or charging check",
  },
  {
    id: "chain_cvt",
    label: "Chain / CVT",
    icon: "cog-outline",
    summary: "Chain snapped / slipped or CVT belt issue",
  },
  {
    id: "brakes",
    label: "Brakes",
    icon: "alert-circle-outline",
    summary: "Brake failure or locked brake caliper",
  },
  {
    id: "electrical",
    label: "Electrical",
    icon: "flash-outline",
    summary: "Electrical / fuse / ignition wiring failure",
  },
  {
    id: "towing",
    label: "Needs Towing",
    icon: "car-outline",
    summary: "Motorcycle is immobile and requires towing to a shop",
  },
];

const HOME_PRESET_MAP: Record<
  string,
  { label: string; symptomId: string; prioritizeTowing?: boolean }
> = {
  roadside: { label: "Roadside Rescue", symptomId: "wont_start" },
  tire: { label: "Tire Care", symptomId: "flat_tire" },
  battery: { label: "Battery Help", symptomId: "dead_battery" },
  tow: {
    label: "Towing Dispatch",
    symptomId: "towing",
    prioritizeTowing: true,
  },
};

function parseCoord(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export default function ConsultsScreen() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [towingOnly, setTowingOnly] = useState(false);
  const [activePresetLabel, setActivePresetLabel] = useState<string | null>(
    null,
  );
  const lastAutoSummaryRef = useRef("");
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [selectedMechanicId, setSelectedMechanicId] = useState<number | null>(
    null,
  );

  const [isLoadingMechanics, setIsLoadingMechanics] = useState(true);
  const [mechanicError, setMechanicError] = useState<string | null>(null);
  const [reviewMechanic, setReviewMechanic] =
    useState<ReviewSheetMechanic | null>(null);

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [selectedMotorcycleId, setSelectedMotorcycleId] = useState<
    number | null
  >(null);

  const [issueDescription, setIssueDescription] = useState("");
  const [manualLocationName, setManualLocationName] = useState("");
  const [breakdownLocation, setBreakdownLocation] =
    useState<BreakdownLocation | null>(null);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);

  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);
  const [activeConsultation, setActiveConsultation] =
    useState<SOSConsultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const buildSymptomText = useCallback((ids: string[]) => {
    const summaries = SYMPTOM_CHIPS.filter((chip) => ids.includes(chip.id)).map(
      (chip) => chip.summary,
    );
    return summaries.length > 0 ? `${summaries.join(". ")}.` : "";
  }, []);

  const syncAutoSummary = useCallback(
    (nextIds: string[]) => {
      const nextAuto = buildSymptomText(nextIds);
      setIssueDescription((current) => {
        const trimmed = current.trim();
        const prevAuto = lastAutoSummaryRef.current.trim();
        lastAutoSummaryRef.current = nextAuto;

        if (!trimmed || trimmed === prevAuto) {
          return nextAuto;
        }
        if (prevAuto && trimmed.startsWith(prevAuto)) {
          const customTail = trimmed.slice(prevAuto.length).trim();
          return [nextAuto, customTail].filter(Boolean).join(" ");
        }
        return [nextAuto, trimmed].filter(Boolean).join(" ");
      });
    },
    [buildSymptomText],
  );

  const handleToggleSymptom = useCallback(
    (chipId: string) => {
      setSelectedSymptoms((prev) => {
        const next = prev.includes(chipId)
          ? prev.filter((id) => id !== chipId)
          : [...prev, chipId];
        syncAutoSummary(next);
        if (chipId === "towing" && !prev.includes(chipId)) {
          setTowingOnly(true);
        }
        return next;
      });
    },
    [syncAutoSummary],
  );

  useEffect(() => {
    if (!preset) return;
    const config = HOME_PRESET_MAP[String(preset).toLowerCase()];
    if (!config) return;

    setActivePresetLabel(config.label);
    setTowingOnly(Boolean(config.prioritizeTowing));
    setSelectedSymptoms([config.symptomId]);
    syncAutoSummary([config.symptomId]);
  }, [preset, syncAutoSummary]);

  const loadMotorcycles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await client.get<GarageResponse>("/user-motorcycles");

      const activeMotorcycles = response.data.data.filter(
        (motorcycle) =>
          motorcycle.is_active === undefined ||
          motorcycle.is_active === null ||
          motorcycle.is_active === true ||
          motorcycle.is_active === 1,
      );

      setMotorcycles(activeMotorcycles);

      setSelectedMotorcycleId((currentId) => {
        if (
          currentId !== null &&
          activeMotorcycles.some((motorcycle) => motorcycle.id === currentId)
        ) {
          return currentId;
        }

        const mainMotorcycle = activeMotorcycles.find(
          (motorcycle) =>
            motorcycle.is_main === true || motorcycle.is_main === 1,
        );

        return mainMotorcycle?.id ?? activeMotorcycles[0]?.id ?? null;
      });
    } catch (error) {
      console.error("Failed to load rider motorcycles:", error);
      setErrorMessage(
        "We couldn't load your garage. Please check your connection and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadMotorcycles();
    }, [loadMotorcycles]),
  );

  const loadMechanics = useCallback(async () => {
    setIsLoadingMechanics(true);
    setMechanicError(null);

    try {
      const response = await client.get<MechanicsResponse>("/mechanics");

      const availableMechanics = response.data.data.data.filter(
        (mechanic) => mechanic.is_available,
      );

      setMechanics(availableMechanics);

      setSelectedMechanicId((currentId) =>
        currentId !== null &&
        availableMechanics.some((mechanic) => mechanic.id === currentId)
          ? currentId
          : null,
      );
    } catch (error) {
      console.error("Failed to load mechanics:", error);
      setMechanicError("Couldn't load mechanics. Please try again.");
    } finally {
      setIsLoadingMechanics(false);
    }
  }, []);

  useEffect(() => {
    void loadMechanics();
  }, [loadMechanics]);

  const selectedMechanic = useMemo(
    () => mechanics.find((m) => m.id === selectedMechanicId) ?? null,
    [mechanics, selectedMechanicId],
  );

  const selectedMechanicCoords = useMemo<MapCoordinates | null>(() => {
    if (!selectedMechanic) return null;
    const lat = parseCoord(selectedMechanic.latitude);
    const lng = parseCoord(selectedMechanic.longitude);
    if (lat === null || lng === null) return null;
    return { latitude: lat, longitude: lng };
  }, [selectedMechanic]);

  // Compute live road route + ETA whenever both breakdown pin and mechanic coordinates exist
  useEffect(() => {
    if (!breakdownLocation || !selectedMechanicCoords) {
      setRouteResult(null);
      return;
    }

    const controller = new AbortController();
    void getRoadRoute(
      selectedMechanicCoords,
      {
        latitude: breakdownLocation.latitude,
        longitude: breakdownLocation.longitude,
      },
      controller.signal,
    )
      .then((res) => {
        if (!controller.signal.aborted) {
          setRouteResult(res);
        }
      })
      .catch(() => {
        // Handled cleanly inside getRoadRoute fallback
      });

    return () => {
      controller.abort();
    };
  }, [breakdownLocation, selectedMechanicCoords]);

  const handleCaptureLocation = async () => {
    if (isCapturingLocation) return;

    setIsCapturingLocation(true);
    setLocationError(null);

    try {
      const location = await getCurrentBreakdownLocation();

      setBreakdownLocation(location);
      setManualLocationName("");
    } catch (error) {
      setLocationError(
        error instanceof Error
          ? error.message
          : "Unable to capture your location. Please try again.",
      );
    } finally {
      setIsCapturingLocation(false);
    }
  };

  const handleMapPinAdjust = useCallback(async (coords: MapCoordinates) => {
    setLocationError(null);
    setManualLocationName("");
    setBreakdownLocation({
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: 0,
      formattedAddress: null,
    });

    const address = await reverseGeocodeCoordinates(
      coords.latitude,
      coords.longitude,
    );
    setBreakdownLocation((prev) =>
      prev &&
      prev.latitude === coords.latitude &&
      prev.longitude === coords.longitude
        ? { ...prev, formattedAddress: address }
        : prev,
    );
  }, []);

  const breakdownMapCenter = useMemo<MapCoordinates>(() => {
    if (breakdownLocation) {
      return {
        latitude: breakdownLocation.latitude,
        longitude: breakdownLocation.longitude,
      };
    }
    if (selectedMechanicCoords) {
      return selectedMechanicCoords;
    }
    return DEFAULT_MAP_CENTER;
  }, [breakdownLocation, selectedMechanicCoords]);

  const breakdownMarkers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [];

    if (breakdownLocation) {
      list.push({
        id: "breakdown-sos",
        latitude: breakdownLocation.latitude,
        longitude: breakdownLocation.longitude,
        title: "Your Breakdown Pin",
        subtitle:
          breakdownLocation.formattedAddress ||
          `${breakdownLocation.latitude.toFixed(5)}, ${breakdownLocation.longitude.toFixed(5)}`,
        kind: "rider",
      });
    }

    if (selectedMechanic && selectedMechanicCoords) {
      list.push({
        id: `mechanic-${selectedMechanic.id}`,
        latitude: selectedMechanicCoords.latitude,
        longitude: selectedMechanicCoords.longitude,
        title:
          selectedMechanic.shop_name ||
          selectedMechanic.name ||
          "Selected Mechanic",
        subtitle: selectedMechanic.specialization || "Dispatched Mechanic",
        kind: "mechanic",
        selected: true,
      });
    }

    return list;
  }, [breakdownLocation, selectedMechanic, selectedMechanicCoords]);

  const routeBadge = useMemo<RouteBadgeInfo | null>(() => {
    if (!routeResult) return null;
    return {
      distanceLabel: formatDistance(routeResult.distanceKm),
      etaLabel: formatEta(routeResult.durationMinutes),
      isEstimate: routeResult.isEstimate,
    };
  }, [routeResult]);

  const handleFindAssistance = async () => {
    if (submissionLock.current) return;

    if (selectedMotorcycleId === null) {
      Alert.alert(
        "Select your motorcycle",
        "Please select the motorcycle that needs assistance.",
      );
      return;
    }

    if (issueDescription.trim().length < 10) {
      Alert.alert(
        "Description required",
        "Please describe the problem using at least 10 characters.",
      );
      return;
    }

    if (selectedMechanicId === null) {
      Alert.alert("Choose a mechanic", "Please select an available mechanic.");
      return;
    }

    const trimmedManualLocation = manualLocationName.trim();

    if (!breakdownLocation && !trimmedManualLocation) {
      Alert.alert(
        "Breakdown location required",
        "Please capture your GPS location, tap a pin on the map, or enter a manual location before requesting assistance.",
      );
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);

    try {
      const locationPayload = breakdownLocation
        ? {
            latitude: breakdownLocation.latitude,
            longitude: breakdownLocation.longitude,
          }
        : {
            location_name: trimmedManualLocation,
          };

      const response = await client.post("/consultations", {
        user_motorcycle_id: selectedMotorcycleId,
        mechanic_id: selectedMechanicId,
        consultation_type: "sos",
        issue_description: issueDescription.trim(),
        payment_method: paymentMethod,
        ...locationPayload,
      });

      const consultation = response.data.data as SOSConsultation;

      setActiveConsultation(consultation);

      router.push({
        pathname: "/consultation/[id]",
        params: { id: String(consultation.id) },
      });
    } catch (error: any) {
      console.error(
        "SOS submission failed:",
        error.response?.data ?? error.message,
      );

      const message =
        error.response?.data?.message ??
        "We couldn't submit your request. Please check your connection and try again.";

      Alert.alert("Request failed", message);
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  const trimmedIssueLength = issueDescription.trim().length;
  const hasLocation =
    Boolean(breakdownLocation) || manualLocationName.trim().length > 0;
  const completedSteps = [
    selectedMotorcycleId !== null,
    selectedMechanicId !== null,
    trimmedIssueLength >= 10,
    hasLocation,
  ].filter(Boolean).length;

  const dispatchableMechanics = mechanics.filter(
    (m) => m.offers_mobile_rescue !== false && m.offers_mobile_rescue !== 0,
  );
  const needsVulcanizing = selectedSymptoms.includes("flat_tire");
  const towingMechanics = dispatchableMechanics.filter((m) => m.offers_towing);
  const displayedMechanics =
    towingOnly && towingMechanics.length > 0
      ? towingMechanics
      : [...dispatchableMechanics].sort((a, b) => {
          if (needsVulcanizing) {
            const vulcDiff =
              Number(Boolean(b.offers_vulcanizing)) -
              Number(Boolean(a.offers_vulcanizing));
            if (vulcDiff !== 0) return vulcDiff;
          }
          return (
            Number(Boolean(b.offers_towing)) - Number(Boolean(a.offers_towing))
          );
        });

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar (Exact Mechanic Dashboard Layout) */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            onPress={() => setSidebarVisible(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu-outline" size={27} color={COLORS.textDark} />
          </TouchableOpacity>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerEyebrow}>RIDER BUDDY SOS</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Roadside Assistance
            </Text>
          </View>
        </View>

        <View style={styles.progressPill}>
          <Ionicons
            name={completedSteps === 4 ? "checkmark-circle" : "flash"}
            size={14}
            color={completedSteps === 4 ? COLORS.success : COLORS.accentPurple}
          />
          <Text style={styles.progressPillText}>{completedSteps}/4 Ready</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Deep Plum SOS Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <View style={styles.heroDot} />
              <Text style={styles.heroBadgeText}>SOS Dispatch</Text>
            </View>

            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.heroTitle}>Need help on the road?</Text>
          <Text style={styles.heroSubtitle}>
            Tell us what&apos;s wrong with your motorcycle so you can find a
            mechanic nearby.
          </Text>

          <View style={styles.heroMetaRow}>
            <View style={styles.heroMetaChip}>
              <Ionicons
                name="bicycle-outline"
                size={14}
                color={COLORS.primary}
              />
              <Text style={styles.heroMetaText}>
                {motorcycles.length}{" "}
                {motorcycles.length === 1 ? "Bike" : "Bikes"}
              </Text>
            </View>
            <View style={styles.heroMetaChip}>
              <Ionicons
                name="construct-outline"
                size={14}
                color={COLORS.primary}
              />
              <Text style={styles.heroMetaText}>
                {mechanics.length} Available
              </Text>
            </View>
          </View>
        </View>

        {/* Active SOS Request Card */}
        {activeConsultation && (
          <View style={styles.activeCard}>
            <View style={styles.activeHeader}>
              <View style={styles.badgeRow}>
                <View style={styles.sosBadge}>
                  <Text style={styles.sosBadgeText}>SOS RESCUE</Text>
                </View>

                <View style={styles.stageBadge}>
                  <Text style={styles.stageBadgeText}>
                    {activeConsultation.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionEyebrow}>
                #{activeConsultation.id}
              </Text>
            </View>

            <Text style={styles.activeTitle}>SOS Request Created</Text>

            <Text style={styles.activeMechanicLine}>
              Mechanic:{" "}
              {mechanics.find((m) => m.id === activeConsultation.mechanic_id)
                ?.name ?? "Selected mechanic"}
            </Text>

            <Text style={styles.activeIssue} numberOfLines={3}>
              {activeConsultation.issue_description}
            </Text>

            <View style={styles.activeHintBox}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color={COLORS.accentPurple}
              />
              <Text style={styles.activeHintText}>
                Keep request #{activeConsultation.id} for reference and open
                request details for live status updates and arrival QR.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.activeActionBtn}
              activeOpacity={0.85}
              onPress={() =>
                router.push(`/consultation/${activeConsultation.id}` as any)
              }
            >
              <Text style={styles.activeActionText}>Open Request Details</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 1: Motorcycle Selection */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 01</Text>
            <Text style={styles.sectionTitle}>Your Motorcycle</Text>
            <Text style={styles.sectionDescription}>
              Select the motorcycle that needs assistance.
            </Text>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          {isLoading ? (
            <View style={styles.stateCard}>
              <ActivityIndicator color={COLORS.accentPurple} size="large" />
              <Text style={styles.stateTitle}>Loading your garage...</Text>
            </View>
          ) : errorMessage ? (
            <View style={styles.stateCard}>
              <Ionicons
                name="alert-circle-outline"
                size={32}
                color={COLORS.danger}
              />
              <Text style={styles.stateError}>{errorMessage}</Text>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => void loadMotorcycles()}
                style={styles.retryButton}
                activeOpacity={0.85}
              >
                <Ionicons name="refresh" size={16} color={COLORS.primary} />
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : motorcycles.length === 0 ? (
            <View style={styles.stateCard}>
              <Ionicons
                name="bicycle-outline"
                size={34}
                color={COLORS.textMuted}
              />
              <Text style={styles.stateTitle}>No active motorcycles found</Text>
              <Text style={styles.stateSubtitle}>
                Register a motorcycle in your garage before requesting roadside
                assistance.
              </Text>
            </View>
          ) : (
            motorcycles.map((motorcycle) => {
              const isSelected = selectedMotorcycleId === motorcycle.id;

              return (
                <TouchableOpacity
                  key={motorcycle.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  activeOpacity={0.85}
                  onPress={() => setSelectedMotorcycleId(motorcycle.id)}
                  style={[
                    styles.selectCard,
                    isSelected && styles.selectCardSelected,
                  ]}
                >
                  <View style={styles.cardIconBox}>
                    <Ionicons
                      name="bicycle-outline"
                      size={20}
                      color={COLORS.accentPurple}
                    />
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {motorcycle.brand?.name ?? "Motorcycle"}{" "}
                        {motorcycle.model}
                      </Text>

                      {(motorcycle.is_main === true ||
                        motorcycle.is_main === 1) && (
                        <View style={styles.mainBadge}>
                          <Text style={styles.mainBadgeText}>MAIN</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.cardAccentLine}>
                      Plate: {motorcycle.plate_number || "Not provided"}
                    </Text>

                    <Text style={styles.cardMetaText}>
                      Fuel:{" "}
                      {motorcycle.fuel_type
                        ? motorcycle.fuel_type.charAt(0).toUpperCase() +
                          motorcycle.fuel_type.slice(1)
                        : "Not specified"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.selectionIndicator,
                      isSelected && styles.selectedIndicator,
                    ]}
                  >
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={COLORS.primary}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* STEP 2: Mechanic Selection */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 02</Text>
            <Text style={styles.sectionTitle}>Choose a Mechanic</Text>
            <Text style={styles.sectionDescription}>
              Select an available mechanic for your motorcycle problem.
            </Text>
          </View>
        </View>
        {(activePresetLabel || towingOnly) && (
          <View style={styles.presetBanner}>
            <View style={styles.presetBannerLeft}>
              <Ionicons
                name={towingOnly ? "car-outline" : "flash-outline"}
                size={15}
                color={COLORS.accentPurple}
              />
              <Text style={styles.presetBannerText}>
                {towingOnly
                  ? towingMechanics.length > 0
                    ? `Showing ${towingMechanics.length} towing-capable mechanic${towingMechanics.length > 1 ? "s" : ""}`
                    : "No towing-only units online — showing all available mechanics"
                  : `Quick Preset: ${activePresetLabel}`}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.presetClearBtn}
              onPress={() => {
                setTowingOnly(false);
                setActivePresetLabel(null);
              }}
            >
              <Text style={styles.presetClearText}>Show all</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.sectionBlock}>
          {isLoadingMechanics ? (
            <View style={styles.stateCard}>
              <ActivityIndicator color={COLORS.accentPurple} size="large" />
              <Text style={styles.stateTitle}>Finding nearby mechanics...</Text>
            </View>
          ) : mechanicError ? (
            <View style={styles.stateCard}>
              <Ionicons
                name="alert-circle-outline"
                size={32}
                color={COLORS.danger}
              />
              <Text style={styles.stateError}>{mechanicError}</Text>

              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => void loadMechanics()}
                style={styles.retryButton}
                activeOpacity={0.85}
              >
                <Ionicons name="refresh" size={16} color={COLORS.primary} />
                <Text style={styles.retryButtonText}>Tap to Retry</Text>
              </TouchableOpacity>
            </View>
          ) : mechanics.length === 0 ? (
            <View style={styles.stateCard}>
              <Ionicons
                name="construct-outline"
                size={34}
                color={COLORS.textMuted}
              />
              <Text style={styles.stateTitle}>No available mechanics</Text>
              <Text style={styles.stateSubtitle}>
                No mechanics are currently online. Try again in a moment.
              </Text>
            </View>
          ) : (
            displayedMechanics.map((mechanic) => {
              const selected = selectedMechanicId === mechanic.id;
              const fee = Number(mechanic.diagnostic_fee_base);

              return (
                <TouchableOpacity
                  key={mechanic.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  activeOpacity={0.85}
                  onPress={() => setSelectedMechanicId(mechanic.id)}
                  style={[
                    styles.mechanicCard,
                    selected && styles.selectCardSelected,
                  ]}
                >
                  <View style={styles.mechanicTopRow}>
                    <View style={styles.badgeRow}>
                      <View
                        style={
                          mechanic.is_verified
                            ? styles.verifiedBadge
                            : styles.unverifiedBadge
                        }
                      >
                        <Text
                          style={
                            mechanic.is_verified
                              ? styles.verifiedBadgeText
                              : styles.unverifiedBadgeText
                          }
                        >
                          {mechanic.is_verified ? "✓ Verified" : "Unverified"}
                        </Text>
                      </View>

                      {mechanic.is_24_7 && (
                        <View style={styles.softBadge}>
                          <Text style={styles.softBadgeText}>24/7</Text>
                        </View>
                      )}
                      {Boolean(mechanic.offers_vulcanizing) && (
                        <View style={styles.mainBadge}>
                          <Text style={styles.mainBadgeText}>VULCANIZING</Text>
                        </View>
                      )}
                      {mechanic.offers_towing && (
                        <View style={styles.mainBadge}>
                          <Text style={styles.mainBadgeText}>TOWING</Text>
                        </View>
                      )}
                    </View>

                    <View
                      style={[
                        styles.selectionIndicator,
                        selected && styles.selectedIndicator,
                      ]}
                    >
                      {selected && (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={COLORS.primary}
                        />
                      )}
                    </View>
                  </View>

                  <Text style={styles.cardTitle}>{mechanic.name}</Text>

                  <Text style={styles.cardAccentLine}>
                    {mechanic.shop_name || "Independent mechanic"}
                  </Text>

                  <Text style={styles.cardMetaText}>
                    Specialty: {mechanic.specialization || "General repairs"}
                  </Text>
                  {(() => {
                    const numericRating = Number(mechanic.rating ?? 0);
                    const hasScore =
                      Number.isFinite(numericRating) && numericRating > 0;
                    const count = Number(mechanic.reviews_count ?? 0);

                    return (
                      <View style={styles.ratingRow}>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.ratingPill}
                          onPress={(event) => {
                            event.stopPropagation();
                            setReviewMechanic(mechanic);
                          }}
                        >
                          <Ionicons
                            name="star"
                            size={13}
                            color={COLORS.primary}
                          />
                          <Text style={styles.ratingScore}>
                            {hasScore ? numericRating.toFixed(1) : "New"}
                          </Text>
                          <Text style={styles.ratingCount}>
                            {count === 1
                              ? "(1 review)"
                              : count > 1
                                ? `(${count} reviews)`
                                : "(No reviews yet)"}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.ratingCtaRow}
                          onPress={(event) => {
                            event.stopPropagation();
                            setReviewMechanic(mechanic);
                          }}
                        >
                          <Text style={styles.ratingCtaText}>Read reviews</Text>
                          <Ionicons
                            name="chevron-forward"
                            size={13}
                            color={COLORS.accentPurple}
                          />
                        </TouchableOpacity>
                      </View>
                    );
                  })()}

                  <View style={styles.mechanicFooterRow}>
                    <Text style={styles.feeLabel}>Diagnostic Fee</Text>
                    <Text style={styles.feeValue}>
                      {Number.isFinite(fee)
                        ? `₱${fee.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : "TBD"}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* STEP 3: Issue Description & Payment Preference */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 03</Text>
            <Text style={styles.sectionTitle}>Describe Your Problem</Text>
            <Text style={styles.sectionDescription}>
              Tap quick symptoms or type what happened to your motorcycle.
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.chipsLabel}>Quick Symptoms</Text>
          <View style={styles.symptomChipsWrap}>
            {SYMPTOM_CHIPS.map((chip) => {
              const selected = selectedSymptoms.includes(chip.id);
              return (
                <TouchableOpacity
                  key={chip.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  activeOpacity={0.82}
                  onPress={() => handleToggleSymptom(chip.id)}
                  style={[
                    styles.symptomChip,
                    selected && styles.symptomChipSelected,
                  ]}
                >
                  <Ionicons
                    name={chip.icon}
                    size={15}
                    color={selected ? COLORS.primary : COLORS.accentPurple}
                  />
                  <Text
                    style={[
                      styles.symptomChipText,
                      selected && styles.symptomChipTextSelected,
                    ]}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            value={issueDescription}
            onChangeText={setIssueDescription}
            placeholder="Example: My motorcycle suddenly stopped running. The engine won't start."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.textArea}
            maxLength={1000}
          />

          <View style={styles.inputFooterRow}>
            <Text
              style={[
                styles.inputHelperText,
                trimmedIssueLength >= 10 && styles.inputHelperValid,
              ]}
            >
              {trimmedIssueLength >= 10
                ? "✓ Ready for dispatch"
                : "Minimum 10 characters"}
            </Text>
            <Text style={styles.characterCount}>{trimmedIssueLength}/1000</Text>
          </View>

          {/* Payment Preference */}
          <View style={styles.paymentSection}>
            <View style={styles.paymentHeaderRow}>
              <Text style={styles.paymentTitleLabel}>Payment Preference</Text>
              <Text style={styles.paymentNote}>Paid directly to mechanic</Text>
            </View>

            <View style={styles.paymentRow}>
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    activeOpacity={0.82}
                    onPress={() => setPaymentMethod(opt.id)}
                    style={[
                      styles.paymentCard,
                      selected && styles.paymentCardSelected,
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={selected ? COLORS.accentPurple : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.paymentOptionLabel,
                        selected && styles.paymentOptionLabelSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text style={styles.paymentOptionSub}>{opt.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* STEP 4: Breakdown Location */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 04</Text>
            <Text style={styles.sectionTitle}>Breakdown Location</Text>
            <Text style={styles.sectionDescription}>
              Capture your GPS pin or tap the map so your mechanic can find you.
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={isCapturingLocation}
            onPress={handleCaptureLocation}
            activeOpacity={0.85}
            style={[
              styles.gpsButton,
              isCapturingLocation && styles.btnDisabled,
            ]}
          >
            {isCapturingLocation ? (
              <>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.gpsButtonText}>Capturing GPS...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="locate-outline"
                  size={18}
                  color={COLORS.primary}
                />
                <Text style={styles.gpsButtonText}>
                  {breakdownLocation
                    ? "Refresh GPS Location"
                    : "Capture GPS Location"}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Interactive Breakdown Pin Map */}
          <View style={styles.mapContainer}>
            <RiderBuddyMap
              center={breakdownMapCenter}
              zoom={15}
              height={215}
              markers={breakdownMarkers}
              routeCoordinates={routeResult?.coordinates ?? []}
              routeBadge={routeBadge}
              onMapPress={handleMapPinAdjust}
            />
          </View>

          <View style={styles.mapHintBar}>
            <Ionicons
              name="pin-outline"
              size={14}
              color={COLORS.accentPurple}
            />
            <Text style={styles.mapHintText}>
              {breakdownLocation
                ? "Tap anywhere on the map to fine-tune your breakdown pin."
                : "Tap Capture GPS Location above or tap directly on the map to drop your SOS pin."}
            </Text>
          </View>

          {breakdownLocation && (
            <View style={styles.gpsSuccessBox}>
              <View style={styles.gpsSuccessHeader}>
                <View style={styles.gpsSuccessHeaderLeft}>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={COLORS.success}
                  />
                  <Text style={styles.gpsSuccessBadge}>
                    SOS PIN LOCKED ON MAP
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setBreakdownLocation(null)}
                  hitSlop={8}
                >
                  <Text style={styles.gpsClearText}>Clear pin</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.gpsSuccessText}>
                {breakdownLocation.formattedAddress
                  ? breakdownLocation.formattedAddress
                  : breakdownLocation.accuracy > 0
                    ? `Accuracy: ~${Math.round(breakdownLocation.accuracy)} meters`
                    : "Pinned via map"}
              </Text>
              <Text style={styles.gpsCoordsText}>
                {[
                  `${breakdownLocation.latitude.toFixed(6)}, ${breakdownLocation.longitude.toFixed(6)}`,
                  breakdownLocation.accuracy > 0
                    ? `±${Math.round(breakdownLocation.accuracy)}m`
                    : "Manual pin",
                ].join(" • ")}
              </Text>
            </View>
          )}

          {locationError && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={COLORS.danger}
              />
              <Text style={styles.errorBannerText}>{locationError}</Text>
            </View>
          )}

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR DESCRIBE LANDMARK</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.manualLocationLabel}>
            GPS unavailable? Describe a nearby landmark or your exact roadside
            location.
          </Text>

          <TextInput
            value={manualLocationName}
            onChangeText={(text) => {
              setManualLocationName(text);
              if (text.trim().length > 0) {
                setBreakdownLocation(null);
              }
            }}
            placeholder="Example: Near SM City CDO main entrance"
            placeholderTextColor={COLORS.textMuted}
            multiline
            maxLength={255}
            textAlignVertical="top"
            style={styles.landmarkInput}
          />
        </View>

        {/* Primary Gold CTA */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Find roadside assistance"
          accessibilityState={{ disabled: isSubmitting }}
          disabled={isSubmitting}
          activeOpacity={0.85}
          onPress={handleFindAssistance}
          style={[styles.submitButton, isSubmitting && styles.btnDisabled]}
        >
          {isSubmitting ? (
            <>
              <ActivityIndicator size="small" color={COLORS.darkBg} />
              <Text style={styles.submitButtonText}>Sending SOS...</Text>
            </>
          ) : (
            <>
              <Ionicons name="flash" size={19} color={COLORS.darkBg} />
              <Text style={styles.submitButtonText}>
                Find Roadside Assistance
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          Your garage and mechanic dispatch are connected. Double-check your
          location before submitting.
        </Text>
      </ScrollView>

      {/* Reusable Dual-Mode Drawer */}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
      <MechanicReviewsSheet
        visible={Boolean(reviewMechanic)}
        mechanic={reviewMechanic}
        onClose={() => setReviewMechanic(null)}
      />
    </SafeAreaView>
  );
}
