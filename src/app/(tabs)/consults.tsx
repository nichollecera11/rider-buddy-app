import { useCallback, useEffect, useRef, useState } from "react";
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
import { useFocusEffect, useRouter } from "expo-router";
import client from "../../api/client";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import MechanicReviewsSheet, {
  type ReviewSheetMechanic,
} from "../../components/MechanicReviewsSheet";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { styles } from "../../styles/consults.styles";
import {
  getCurrentBreakdownLocation,
  type BreakdownLocation,
} from "../../utils/location";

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
  rating?: number | string | null;
  reviews_count?: number | null;
  latitude: number | null;
  longitude: number | null;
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

export default function ConsultsScreen() {
  const router = useRouter();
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

  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);
  const [activeConsultation, setActiveConsultation] =
    useState<SOSConsultation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  useEffect(() => {
    void loadMotorcycles();
  }, [loadMotorcycles]);
  const handleCaptureLocation = async () => {
    if (isCapturingLocation) return;

    setIsCapturingLocation(true);
    setLocationError(null);

    try {
      const location = await getCurrentBreakdownLocation();

      setBreakdownLocation(location);
      setManualLocationName("");

      Alert.alert(
        "Location captured",
        `GPS accuracy: approximately ${Math.round(location.accuracy)} meters.`,
      );
    } catch (error) {
      setBreakdownLocation(null);

      setLocationError(
        error instanceof Error
          ? error.message
          : "Unable to capture your location. Please try again.",
      );
    } finally {
      setIsCapturingLocation(false);
    }
  };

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
        "Please capture your GPS location or enter a manual location before requesting assistance.",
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

  const INITIAL_MAP_REGION = {
    latitude: 8.4542,
    longitude: 124.6319,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  };
  const mappableMechanics = mechanics.filter((mechanic) => {
    if (mechanic.latitude == null || mechanic.longitude == null) {
      return false;
    }

    const latitude = Number(mechanic.latitude);
    const longitude = Number(mechanic.longitude);

    return (
      Number.isFinite(latitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      Number.isFinite(longitude) &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  const trimmedIssueLength = issueDescription.trim().length;
  const hasLocation =
    Boolean(breakdownLocation) || manualLocationName.trim().length > 0;
  const completedSteps = [
    selectedMotorcycleId !== null,
    selectedMechanicId !== null,
    trimmedIssueLength >= 10,
    hasLocation,
  ].filter(Boolean).length;

  const [sidebarVisible, setSidebarVisible] = useState(false);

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

        {/* Active SOS Request Card (Matches Mechanic Active Job Card) */}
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
            mechanics.map((mechanic) => {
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
                        ? `₱${fee.toLocaleString("en-PH", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                        : "Not available"}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* STEP 3: Problem Description */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 03</Text>
            <Text style={styles.sectionTitle}>Describe Your Problem</Text>
            <Text style={styles.sectionDescription}>
              Tell the mechanic what happened to your motorcycle.
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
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
                ? "Description looks good"
                : "Minimum 10 characters required"}
            </Text>
            <Text style={styles.characterCount}>{trimmedIssueLength}/1000</Text>
          </View>
        </View>

        {/* STEP 4: Breakdown Location */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderText}>
            <Text style={styles.sectionEyebrow}>STEP 04</Text>
            <Text style={styles.sectionTitle}>Breakdown Location</Text>
            <Text style={styles.sectionDescription}>
              Share your current GPS pin so your selected mechanic can reach
              you.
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

          {breakdownLocation && (
            <View style={styles.gpsSuccessBox}>
              <View style={styles.gpsSuccessHeader}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={COLORS.success}
                />
                <Text style={styles.gpsSuccessBadge}>
                  GPS LOCATION CAPTURED
                </Text>
              </View>
              <Text style={styles.gpsSuccessText}>
                Accuracy: ~{Math.round(breakdownLocation.accuracy)} meters
              </Text>
              <Text style={styles.gpsCoordsText}>
                {breakdownLocation.latitude.toFixed(6)},{" "}
                {breakdownLocation.longitude.toFixed(6)}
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
