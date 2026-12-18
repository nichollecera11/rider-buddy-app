import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { mechanicApi } from "../../api/mechanic";
import { walletApi } from "../../api/wallet";
import {
  AppSidebarDrawer,
  type DrawerNavGroup,
} from "../../components/AppSidebarDrawer";
import RiderBuddyMap, {
  type MapMarker,
  type RouteBadgeInfo,
} from "../../components/RiderBuddyMap";
import { DEFAULT_MAP_CENTER, type MapCoordinates } from "../../config/maps";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { styles } from "../../styles/mechanicDashboard.styles";
import type { MechanicConsultation } from "../../types/mechanic";
import { getCurrentMechanicLocation } from "../../utils/location";
import {
  formatDistance,
  formatEta,
  getRoadRoute,
  haversineDistanceKm,
} from "../../utils/routing";

type ToggleAvailabilityPayload = {
  is_available: boolean;
  latitude?: number;
  longitude?: number;
};

function parseCoord(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function openExternalNavigation(
  latitude: number,
  longitude: number,
  label?: string | null,
) {
  const encodedLabel = encodeURIComponent(
    label?.trim() || "Rider Breakdown Location",
  );
  const googleUrl =
    Platform.OS === "ios"
      ? `https://maps.apple.com/?daddr=${latitude},${longitude}&q=${encodedLabel}`
      : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
  const wazeUrl = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;

  Alert.alert(
    "Navigate to Rider",
    `Open turn-by-turn directions to ${label?.trim() || "rider's pin"}?`,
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
}

export default function MechanicDashboardScreen() {
  const { unreadCount } = useNotifications();
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { mechanicProfile, refreshMe } = useAuth();

  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [capturingGps, setCapturingGps] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [liveMechanicCoords, setLiveMechanicCoords] =
    useState<MapCoordinates | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [routeCoords, setRouteCoords] = useState<MapCoordinates[]>([]);
  const [routeBadge, setRouteBadge] = useState<RouteBadgeInfo | null>(null);

  const {
    data: dashboard,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ["mechanic-dashboard"],
    queryFn: mechanicApi.getDashboard,
    refetchInterval: 15000,
  });

  const { data: walletData, refetch: refetchWallet } = useQuery({
    queryKey: ["mechanic-wallet"],
    queryFn: walletApi.getWallet,
  });

  const { data: pendingJobs = [], refetch: refetchPending } = useQuery({
    queryKey: ["mechanic-pending-consultations"],
    queryFn: () => mechanicApi.getConsultations({ status: "pending" }),
    refetchInterval: 12000,
  });

  // Grab fast initial GPS fix for the mechanic radar pin without blocking UI
  useEffect(() => {
    let active = true;

    async function locateMechanic() {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.status !== "granted") return;

        const cached = await Location.getLastKnownPositionAsync({
          maxAge: 5 * 60 * 1000,
        });
        if (cached && active) {
          setLiveMechanicCoords({
            latitude: cached.coords.latitude,
            longitude: cached.coords.longitude,
          });
        }

        const fresh = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (active) {
          setLiveMechanicCoords({
            latitude: fresh.coords.latitude,
            longitude: fresh.coords.longitude,
          });
        }
      } catch {
        // Fall back to saved profile/dashboard coordinates
      }
    }

    void locateMechanic();
    return () => {
      active = false;
    };
  }, []);

  const availabilityMutation = useMutation({
    mutationFn: (payload: ToggleAvailabilityPayload) =>
      mechanicApi.toggleAvailability(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mechanic-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["mechanic-wallet"] }),
        refreshMe(),
      ]);
    },
    onError: (error: any) => {
      const errorCode = error?.response?.data?.error_code;
      const msg =
        error?.response?.data?.message ||
        "Could not update your availability right now.";

      if (errorCode === "INSUFFICIENT_WALLET_BALANCE") {
        Alert.alert("Low Service Credits", msg, [
          { text: "Later", style: "cancel" },
          {
            text: "Top Up Now",
            onPress: () => router.push("/(mechanic)/wallet" as any),
          },
        ]);
        return;
      }

      Alert.alert("Update Failed", msg);
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (consultationId: number) =>
      mechanicApi.acceptConsultation(consultationId),
    onSuccess: async (accepted) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mechanic-dashboard"] }),
        queryClient.invalidateQueries({
          queryKey: ["mechanic-pending-consultations"],
        }),
        queryClient.invalidateQueries({ queryKey: ["mechanic-consultations"] }),
      ]);
      router.push(`/consultation/${accepted.id}` as any);
    },
    onError: (error: any) => {
      const msg =
        error?.response?.data?.message ||
        "This request could not be accepted. It may have been cancelled.";
      Alert.alert("Unable to Accept", msg);
    },
  });

  const isAvailable =
    dashboard?.mechanic.is_available ?? mechanicProfile?.is_available ?? false;
  const shopName =
    dashboard?.mechanic.shop_name ||
    mechanicProfile?.shop_name ||
    "Mechanic Hub";
  const counts = dashboard?.counts ?? {
    pending: 0,
    accepted: 0,
    ongoing: 0,
    completed_today: 0,
    total_completed: 0,
  };
  const activeJob = dashboard?.active_consultation ?? null;

  const savedCoords = useMemo<MapCoordinates | null>(() => {
    const lat = parseCoord(dashboard?.mechanic.latitude);
    const lng = parseCoord(dashboard?.mechanic.longitude);
    if (lat === null || lng === null) return null;
    return { latitude: lat, longitude: lng };
  }, [dashboard?.mechanic.latitude, dashboard?.mechanic.longitude]);

  const mechanicCoords = liveMechanicCoords ?? savedCoords;
  const hasSavedCoords = savedCoords !== null;
  const isToggling = capturingGps || availabilityMutation.isPending;

  // Combine active job + pending SOS/standard requests into one radar list
  const radarJobs = useMemo<MechanicConsultation[]>(() => {
    const list: MechanicConsultation[] = [];
    if (activeJob) list.push(activeJob);
    for (const item of pendingJobs) {
      if (!list.some((existing) => existing.id === item.id)) {
        list.push(item);
      }
    }
    return list;
  }, [activeJob, pendingJobs]);

  // Auto-select active job (or nearest pending job) so route + ETA appear automatically
  useEffect(() => {
    if (radarJobs.length === 0) {
      setSelectedJobId(null);
      return;
    }
    setSelectedJobId((current) => {
      if (current !== null && radarJobs.some((j) => j.id === current)) {
        return current;
      }
      if (activeJob) return activeJob.id;
      const firstWithCoords = radarJobs.find(
        (j) =>
          parseCoord(j.latitude) !== null && parseCoord(j.longitude) !== null,
      );
      return firstWithCoords?.id ?? radarJobs[0].id;
    });
  }, [radarJobs, activeJob]);

  const selectedJob = useMemo(
    () => radarJobs.find((j) => j.id === selectedJobId) ?? null,
    [radarJobs, selectedJobId],
  );

  // Fetch live OSRM road route + ETA whenever mechanic location or selected rider changes
  useEffect(() => {
    if (!mechanicCoords || !selectedJob) {
      setRouteCoords([]);
      setRouteBadge(null);
      return;
    }

    const jobLat = parseCoord(selectedJob.latitude);
    const jobLng = parseCoord(selectedJob.longitude);
    if (jobLat === null || jobLng === null) {
      setRouteCoords([]);
      setRouteBadge(null);
      return;
    }

    const controller = new AbortController();
    let active = true;

    void getRoadRoute(
      mechanicCoords,
      { latitude: jobLat, longitude: jobLng },
      controller.signal,
    )
      .then((res) => {
        if (!active) return;
        setRouteCoords(res.coordinates);
        setRouteBadge({
          distanceLabel: formatDistance(res.distanceKm),
          etaLabel: formatEta(res.durationMinutes),
          isEstimate: res.isEstimate,
        });
      })
      .catch(() => {
        // Ignore aborted route requests
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [mechanicCoords, selectedJob]);

  const getJobDistanceLabel = useCallback(
    (job: MechanicConsultation): string | null => {
      if (!mechanicCoords) return null;
      const lat = parseCoord(job.latitude);
      const lng = parseCoord(job.longitude);
      if (lat === null || lng === null) return null;
      return formatDistance(
        haversineDistanceKm(mechanicCoords, { latitude: lat, longitude: lng }),
      );
    },
    [mechanicCoords],
  );

  const mapMarkers = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [];

    if (mechanicCoords) {
      markers.push({
        id: "mechanic-self",
        latitude: mechanicCoords.latitude,
        longitude: mechanicCoords.longitude,
        title: `${shopName} (You)`,
        subtitle: isAvailable ? "Online • Broadcasting GPS" : "Offline",
        kind: "user",
      });
    }

    for (const job of radarJobs) {
      const lat = parseCoord(job.latitude);
      const lng = parseCoord(job.longitude);
      if (lat === null || lng === null) continue;

      const dist = getJobDistanceLabel(job);
      markers.push({
        id: `job-${job.id}`,
        latitude: lat,
        longitude: lng,
        title: `${job.user?.name || "Rider"} (${
          job.consultation_type === "sos" ? "SOS" : "Standard"
        })`,
        subtitle: [
          job.location_name || job.issue_description,
          dist ? `${dist} away` : null,
        ]
          .filter(Boolean)
          .join(" • "),
        kind: "rider",
        selected: job.id === selectedJobId,
      });
    }

    return markers;
  }, [
    mechanicCoords,
    shopName,
    isAvailable,
    radarJobs,
    selectedJobId,
    getJobDistanceLabel,
  ]);

  const handleMarkerPress = (markerId: string) => {
    if (!markerId.startsWith("job-")) return;
    const id = Number(markerId.replace("job-", ""));
    if (Number.isFinite(id)) {
      setSelectedJobId(id);
    }
  };

  const drawerGroups: DrawerNavGroup[] = [
    {
      title: "MECHANIC WORKSPACE",
      items: [
        {
          label: "Map Radar Dashboard",
          icon: "navigate-outline",
          route: "/(mechanic)",
        },
        {
          label: "Incoming & Active Jobs",
          icon: "construct-outline",
          route: "/(mechanic)/jobs",
        },
        {
          label: "Service Wallet",
          icon: "wallet-outline",
          route: "/(mechanic)/wallet",
        },
      ],
    },
    {
      title: "YOUR ACCOUNT",
      items: [
        {
          label: "Mechanic Profile",
          icon: "person-outline",
          route: "/(mechanic)/profile",
        },
      ],
    },
  ];

  const handleToggleAvailability = async () => {
    if (isToggling) return;

    if (isAvailable) {
      availabilityMutation.mutate({ is_available: false });
      return;
    }

    setCapturingGps(true);
    try {
      const location = await getCurrentMechanicLocation();
      setLiveMechanicCoords({
        latitude: location.latitude,
        longitude: location.longitude,
      });

      availabilityMutation.mutate({
        is_available: true,
        latitude: location.latitude,
        longitude: location.longitude,
      });
    } catch (err: any) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to capture your GPS location.";

      if (hasSavedCoords) {
        Alert.alert(
          "GPS Unavailable",
          `${message}\n\nYou can still go online using your last saved shop coordinates.`,
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Use Last Location",
              onPress: () =>
                availabilityMutation.mutate({ is_available: true }),
            },
          ],
        );
      } else {
        Alert.alert("Location Required", message);
      }
    } finally {
      setCapturingGps(false);
    }
  };

  const handleAcceptPending = (job: MechanicConsultation) => {
    if (acceptMutation.isPending) return;
    Alert.alert(
      "Accept Rescue Request?",
      `Accept #${job.id} from ${job.user?.name || "Rider"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept Job",
          onPress: () => acceptMutation.mutate(job.id),
        },
      ],
    );
  };

  const topOffset = Math.max(insets.top + 8, 16);
  const selectedJobLat = selectedJob ? parseCoord(selectedJob.latitude) : null;
  const selectedJobLng = selectedJob ? parseCoord(selectedJob.longitude) : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Top Live Interactive Radar Map */}
      <View
        style={[styles.mapSection, mapExpanded && styles.mapSectionExpanded]}
      >
        <RiderBuddyMap
          fullBleed
          center={mechanicCoords ?? DEFAULT_MAP_CENTER}
          zoom={14}
          recenterBottomOffset={26}
          markers={mapMarkers}
          routeCoordinates={routeCoords}
          routeBadge={routeBadge}
          onMarkerPress={handleMarkerPress}
        />

        {/* Floating Top Command Bar (Menu + 1-Tap Online Switch + Wallet) */}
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
            style={[
              styles.onlineTogglePill,
              isAvailable
                ? styles.onlineTogglePillActive
                : styles.onlineTogglePillOffline,
            ]}
            onPress={() => void handleToggleAvailability()}
            disabled={isToggling}
            activeOpacity={0.85}
          >
            <View style={styles.onlineToggleLeft}>
              {isToggling ? (
                <ActivityIndicator
                  size="small"
                  color={isAvailable ? COLORS.primary : COLORS.accentPurple}
                />
              ) : (
                <View
                  style={[
                    styles.statusDot,
                    isAvailable
                      ? styles.statusDotOnline
                      : styles.statusDotOffline,
                  ]}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.onlineToggleTitle,
                    isAvailable
                      ? styles.onlineToggleTitleActive
                      : styles.onlineToggleTitleOffline,
                  ]}
                  numberOfLines={1}
                >
                  {shopName}
                </Text>
                <Text
                  style={[
                    styles.onlineToggleSub,
                    isAvailable
                      ? styles.onlineToggleSubActive
                      : styles.onlineToggleSubOffline,
                  ]}
                  numberOfLines={1}
                >
                  {isToggling
                    ? capturingGps
                      ? "Syncing GPS..."
                      : "Updating..."
                    : isAvailable
                      ? "Online • Accepting SOS"
                      : "Offline • Tap to go live"}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.onlineSwitchChip,
                isAvailable
                  ? styles.onlineSwitchChipActive
                  : styles.onlineSwitchChipOffline,
              ]}
            >
              <Text
                style={[
                  styles.onlineSwitchChipText,
                  isAvailable
                    ? styles.onlineSwitchChipTextActive
                    : styles.onlineSwitchChipTextOffline,
                ]}
              >
                {isAvailable ? "LIVE" : "GO"}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.walletPill}
            activeOpacity={0.85}
            onPress={() => router.push("/(mechanic)/wallet" as any)}
          >
            <Ionicons
              name="wallet-outline"
              size={15}
              color={COLORS.accentPurple}
            />
            <Text style={styles.walletPillText}>
              {"\u20B1"}
              {Number(walletData?.wallet.balance ?? 0).toFixed(0)}
            </Text>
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

        {/* Floating Preview Card When Tapping a Rider Pin */}
        {selectedJob ? (
          <View style={styles.selectedJobToast}>
            <TouchableOpacity
              style={styles.selectedJobToastInfo}
              activeOpacity={0.85}
              onPress={() =>
                router.push(`/consultation/${selectedJob.id}` as any)
              }
            >
              <View style={styles.selectedJobToastTop}>
                <View
                  style={
                    selectedJob.consultation_type === "sos"
                      ? styles.toastTypeBadgeSos
                      : styles.toastTypeBadgeStd
                  }
                >
                  <Text
                    style={
                      selectedJob.consultation_type === "sos"
                        ? styles.toastTypeTextSos
                        : styles.toastTypeTextStd
                    }
                  >
                    {selectedJob.consultation_type === "sos"
                      ? "SOS"
                      : "STANDARD"}
                  </Text>
                </View>
                <Text style={styles.selectedJobToastName} numberOfLines={1}>
                  {selectedJob.user?.name || "Rider"}
                </Text>
              </View>
              <Text style={styles.selectedJobToastMeta} numberOfLines={1}>
                {[
                  getJobDistanceLabel(selectedJob),
                  selectedJob.location_name || selectedJob.issue_description,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>
            </TouchableOpacity>

            {selectedJobLat !== null && selectedJobLng !== null ? (
              <TouchableOpacity
                style={styles.toastNavBtn}
                onPress={() =>
                  openExternalNavigation(
                    selectedJobLat,
                    selectedJobLng,
                    selectedJob.location_name,
                  )
                }
                accessibilityLabel="Navigate to rider"
                activeOpacity={0.85}
              >
                <Ionicons name="navigate" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={styles.toastPrimaryBtn}
              activeOpacity={0.85}
              onPress={() => {
                if (selectedJob.status === "pending") {
                  handleAcceptPending(selectedJob);
                } else {
                  router.push(`/consultation/${selectedJob.id}` as any);
                }
              }}
            >
              <Text style={styles.toastPrimaryBtnText}>
                {selectedJob.status === "pending" ? "Accept" : "Open"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.toastCloseBtn}
              onPress={() => setSelectedJobId(null)}
              accessibilityLabel="Close pin preview"
            >
              <Ionicons name="close" size={16} color="#CFC7D8" />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Bottom Map Badges (Radar Count + Expand Map Toggle) */}
        <View style={styles.mapBottomOverlay}>
          <View style={styles.radarBadge}>
            <View
              style={
                pendingJobs.length > 0
                  ? styles.radarDotActive
                  : styles.radarDotIdle
              }
            />
            <Text style={styles.radarBadgeText}>
              {activeJob
                ? `Active Rescue #${activeJob.id}`
                : pendingJobs.length > 0
                  ? `${pendingJobs.length} rider request${pendingJobs.length === 1 ? "" : "s"} nearby`
                  : isAvailable
                    ? "Scanning for roadside SOS..."
                    : "Radar paused (Offline)"}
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

      {/* Curved Bottom Command Sheet */}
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

        {isLoading ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color={COLORS.accentPurple} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  void refetch();
                  void refetchWallet();
                  void refetchPending();
                }}
                tintColor={COLORS.accentPurple}
              />
            }
          >
            {/* Active Assignment Card */}
            {activeJob ? (
              <>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.sectionEyebrow}>
                      CURRENT ASSIGNMENT
                    </Text>
                    <Text style={styles.sectionTitle}>Active Rescue</Text>
                  </View>
                  <Text style={styles.sectionEyebrow}>#{activeJob.id}</Text>
                </View>

                <View style={styles.activeCard}>
                  <View style={styles.activeHeader}>
                    <View style={styles.badgeRow}>
                      <View
                        style={
                          activeJob.consultation_type === "sos"
                            ? styles.sosBadge
                            : styles.standardBadge
                        }
                      >
                        <Text
                          style={
                            activeJob.consultation_type === "sos"
                              ? styles.sosBadgeText
                              : styles.standardBadgeText
                          }
                        >
                          {activeJob.consultation_type === "sos"
                            ? "SOS RESCUE"
                            : "STANDARD"}
                        </Text>
                      </View>

                      <View style={styles.stageBadge}>
                        <Text style={styles.stageBadgeText}>
                          {activeJob.status}
                        </Text>
                      </View>
                    </View>

                    {getJobDistanceLabel(activeJob) ? (
                      <View style={styles.distanceChip}>
                        <Ionicons
                          name="navigate-outline"
                          size={11}
                          color={COLORS.darkBg}
                        />
                        <Text style={styles.distanceChipText}>
                          {getJobDistanceLabel(activeJob)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.activeRiderName}>
                    {activeJob.user?.name || "Rider"}
                  </Text>
                  <Text style={styles.activeBikeText}>
                    {[
                      activeJob.motorcycle?.brand?.name,
                      activeJob.motorcycle?.model,
                      activeJob.motorcycle?.plate_number,
                    ]
                      .filter(Boolean)
                      .join(" • ") || "Registered Motorcycle"}
                  </Text>

                  <Text style={styles.activeIssue} numberOfLines={2}>
                    {activeJob.issue_description}
                  </Text>

                  {activeJob.location_name ? (
                    <View style={styles.activeLocationRow}>
                      <Ionicons
                        name="location-outline"
                        size={15}
                        color={COLORS.accentPurple}
                      />
                      <Text style={styles.activeLocationText} numberOfLines={1}>
                        {activeJob.location_name}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.activeActionsRow}>
                    {parseCoord(activeJob.latitude) !== null &&
                    parseCoord(activeJob.longitude) !== null ? (
                      <TouchableOpacity
                        style={styles.navSecondaryBtn}
                        activeOpacity={0.85}
                        onPress={() =>
                          openExternalNavigation(
                            Number(activeJob.latitude),
                            Number(activeJob.longitude),
                            activeJob.location_name,
                          )
                        }
                      >
                        <Ionicons
                          name="navigate"
                          size={15}
                          color={COLORS.accentPurple}
                        />
                        <Text style={styles.navSecondaryText}>Navigate</Text>
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      style={styles.activeActionBtn}
                      activeOpacity={0.85}
                      onPress={() =>
                        router.push(`/consultation/${activeJob.id}` as any)
                      }
                    >
                      <Text style={styles.activeActionText}>
                        Open Job Details
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={16}
                        color={COLORS.primary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            ) : null}

            {/* Incoming Requests Queue */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>RADAR DISPATCH</Text>
                <Text style={styles.sectionTitle}>Incoming Requests</Text>
              </View>

              <TouchableOpacity
                onPress={() => router.push("/(mechanic)/jobs" as any)}
              >
                <Text style={styles.sectionLink}>Job Board</Text>
              </TouchableOpacity>
            </View>

            {pendingJobs.length > 0 ? (
              pendingJobs.map((job) => {
                const isSelected = job.id === selectedJobId;
                const distLabel = getJobDistanceLabel(job);

                return (
                  <TouchableOpacity
                    key={job.id}
                    style={[
                      styles.pendingCard,
                      isSelected && styles.pendingCardSelected,
                    ]}
                    activeOpacity={0.88}
                    onPress={() => setSelectedJobId(job.id)}
                  >
                    <View style={styles.pendingTopRow}>
                      <View style={styles.badgeRow}>
                        <View
                          style={
                            job.consultation_type === "sos"
                              ? styles.sosBadge
                              : styles.standardBadge
                          }
                        >
                          <Text
                            style={
                              job.consultation_type === "sos"
                                ? styles.sosBadgeText
                                : styles.standardBadgeText
                            }
                          >
                            {job.consultation_type === "sos"
                              ? "SOS REQUEST"
                              : "STANDARD"}
                          </Text>
                        </View>
                        <Text style={styles.sectionEyebrow}>#{job.id}</Text>
                      </View>

                      {distLabel ? (
                        <View style={styles.distanceChip}>
                          <Ionicons
                            name="location"
                            size={11}
                            color={COLORS.darkBg}
                          />
                          <Text style={styles.distanceChipText}>
                            {distLabel}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Text style={styles.activeRiderName}>
                      {job.user?.name || "Rider"}
                    </Text>
                    <Text style={styles.activeIssue} numberOfLines={2}>
                      {job.issue_description}
                    </Text>

                    {job.location_name ? (
                      <View style={styles.activeLocationRow}>
                        <Ionicons
                          name="pin-outline"
                          size={14}
                          color={COLORS.accentPurple}
                        />
                        <Text
                          style={styles.activeLocationText}
                          numberOfLines={1}
                        >
                          {job.location_name}
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.pendingFooterRow}>
                      <Text style={styles.pendingFeeText}>
                        {job.agreed_diagnostic_fee != null
                          ? `Fee: \u20B1${Number(job.agreed_diagnostic_fee).toFixed(0)}`
                          : "Diagnostic Fee"}
                      </Text>

                      <TouchableOpacity
                        style={styles.pendingAcceptBtn}
                        activeOpacity={0.85}
                        disabled={acceptMutation.isPending}
                        onPress={() => handleAcceptPending(job)}
                      >
                        <Ionicons
                          name="checkmark-circle"
                          size={15}
                          color={COLORS.darkBg}
                        />
                        <Text style={styles.pendingAcceptText}>Accept</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.emptyCard}>
                <Ionicons
                  name="radio-outline"
                  size={28}
                  color={COLORS.textMuted}
                />
                <Text style={styles.emptyTitle}>No pending requests yet</Text>
                <Text style={styles.emptySubtitle}>
                  {isAvailable
                    ? "Your GPS pin is live on the rider map. New SOS requests will appear here and pin on the map automatically."
                    : "Tap GO in the top bar to go online and broadcast your location to nearby riders."}
                </Text>
              </View>
            )}

            {/* Compact Today's Stats Strip */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>PERFORMANCE</Text>
                <Text style={styles.sectionTitle}>Today&apos;s Overview</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <TouchableOpacity
                style={[
                  styles.statMiniCard,
                  counts.pending > 0 && styles.statMiniCardHighlight,
                ]}
                activeOpacity={0.85}
                onPress={() => router.push("/(mechanic)/jobs" as any)}
              >
                <Text style={styles.statMiniValue}>{counts.pending}</Text>
                <Text style={styles.statMiniLabel}>Pending</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.statMiniCard}
                activeOpacity={0.85}
                onPress={() => router.push("/(mechanic)/jobs" as any)}
              >
                <Text style={styles.statMiniValue}>
                  {counts.accepted + counts.ongoing}
                </Text>
                <Text style={styles.statMiniLabel}>Active</Text>
              </TouchableOpacity>

              <View style={styles.statMiniCard}>
                <Text style={styles.statMiniValue}>
                  {counts.completed_today}
                </Text>
                <Text style={styles.statMiniLabel}>Today</Text>
              </View>

              <View style={styles.statMiniCard}>
                <Text style={styles.statMiniValue}>
                  {counts.total_completed}
                </Text>
                <Text style={styles.statMiniLabel}>All-Time</Text>
              </View>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Reusable Dual-Mode Drawer */}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={drawerGroups}
      />
    </View>
  );
}
