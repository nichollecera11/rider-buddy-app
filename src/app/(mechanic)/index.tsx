import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { mechanicApi } from "../../api/mechanic";
import { walletApi } from "../../api/wallet";
import {
  AppSidebarDrawer,
  DrawerNavGroup,
} from "../../components/AppSidebarDrawer";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/mechanicDashboard.styles";
import { getCurrentMechanicLocation } from "../../utils/location";

type ToggleAvailabilityPayload = {
  is_available: boolean;
  latitude?: number;
  longitude?: number;
};

export default function MechanicDashboardScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mechanicProfile, refreshMe } = useAuth();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [capturingGps, setCapturingGps] = useState(false);
  const [lastSyncedArea, setLastSyncedArea] = useState<string | null>(null);

  const {
    data: dashboard,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ["mechanic-dashboard"],
    queryFn: mechanicApi.getDashboard,
  });
  const { data: walletData, refetch: refetchWallet } = useQuery({
    queryKey: ["mechanic-wallet"],
    queryFn: walletApi.getWallet,
  });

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
  const hasSavedCoords =
    dashboard?.mechanic.latitude != null &&
    dashboard?.mechanic.longitude != null;
  const isToggling = capturingGps || availabilityMutation.isPending;

  const drawerGroups: DrawerNavGroup[] = [
    {
      title: "MECHANIC WORKSPACE",
      items: [
        {
          label: "Command Dashboard",
          icon: "speedometer-outline",
          route: "/(mechanic)",
        },
        {
          label: "Incoming & Active Jobs",
          icon: "construct-outline",
          route: "/(mechanic)/jobs",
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

    // Going offline doesn't need a fresh GPS lock
    if (isAvailable) {
      availabilityMutation.mutate({ is_available: false });
      return;
    }

    // Going online: capture live GPS so nearby riders can discover this mechanic
    setCapturingGps(true);
    try {
      const location = await getCurrentMechanicLocation();
      setLastSyncedArea(
        location.formattedAddress ||
          `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`,
      );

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

      // If mechanic already has saved coordinates on file, offer fallback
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            onPress={() => setSidebarVisible(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu-outline" size={27} color={COLORS.textDark} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.headerEyebrow}>MECHANIC MODE</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {shopName}
            </Text>
          </View>
        </View>

        <View style={styles.ratingPill}>
          <Ionicons name="star" size={14} color={COLORS.warning} />
          <Text style={styles.ratingText}>
            {(dashboard?.mechanic.rating ?? 0).toFixed(1)}
          </Text>
        </View>
      </View>

      {/* Reusable Dual-Mode Drawer */}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={drawerGroups}
      />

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
              }}
              tintColor={COLORS.accentPurple}
            />
          }
        >
          {/* Availability Command Card */}
          <View style={styles.statusCard}>
            <View style={styles.statusTopRow}>
              <View
                style={[
                  styles.statusPill,
                  isAvailable
                    ? styles.statusPillOnline
                    : styles.statusPillOffline,
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    isAvailable
                      ? styles.statusDotOnline
                      : styles.statusDotOffline,
                  ]}
                />
                <Text
                  style={[
                    styles.statusPillText,
                    isAvailable
                      ? styles.statusPillTextOnline
                      : styles.statusPillTextOffline,
                  ]}
                >
                  {isAvailable
                    ? "Online & Accepting Jobs"
                    : "Currently Offline"}
                </Text>
              </View>

              <Ionicons
                name={isAvailable ? "radio-outline" : "moon-outline"}
                size={20}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.statusTitle}>
              {isAvailable
                ? "You’re live on Rider Buddy"
                : "Ready to take jobs?"}
            </Text>
            <Text style={styles.statusSubtitle}>
              {isAvailable
                ? lastSyncedArea
                  ? `Broadcasting from ${lastSyncedArea}. Nearby riders can now find and book you.`
                  : "Riders nearby can see your shop and send SOS or standard consultation requests."
                : "Go online to sync your GPS, appear in nearby searches, and receive roadside jobs."}
            </Text>

            <TouchableOpacity
              style={[
                styles.toggleBtn,
                isAvailable
                  ? styles.toggleBtnGoOffline
                  : styles.toggleBtnGoOnline,
                isToggling && styles.toggleBtnDisabled,
              ]}
              onPress={() => void handleToggleAvailability()}
              disabled={isToggling}
              activeOpacity={0.85}
            >
              {isToggling ? (
                <>
                  <ActivityIndicator
                    size="small"
                    color={isAvailable ? COLORS.textLight : COLORS.darkBg}
                  />
                  <Text
                    style={
                      isAvailable
                        ? styles.toggleBtnTextLight
                        : styles.toggleBtnTextDark
                    }
                  >
                    {capturingGps ? "Syncing GPS..." : "Updating..."}
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons
                    name={isAvailable ? "pause-circle-outline" : "flash"}
                    size={19}
                    color={isAvailable ? COLORS.textLight : COLORS.darkBg}
                  />
                  <Text
                    style={
                      isAvailable
                        ? styles.toggleBtnTextLight
                        : styles.toggleBtnTextDark
                    }
                  >
                    {isAvailable ? "Go Offline" : "Go Online Now"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Live Job Counters */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>LIVE QUEUE</Text>
              <Text style={styles.sectionTitle}>Today’s Overview</Text>
            </View>

            <TouchableOpacity
              onPress={() => router.push("/(mechanic)/jobs" as any)}
            >
              <Text style={styles.sectionLink}>View all jobs</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsGrid}>
            <TouchableOpacity
              style={[
                styles.statCard,
                counts.pending > 0 && styles.statCardHighlight,
              ]}
              activeOpacity={0.85}
              onPress={() => router.push("/(mechanic)/jobs" as any)}
            >
              <View style={styles.statIconBox}>
                <Ionicons
                  name="notifications-outline"
                  size={18}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.statValue}>{counts.pending}</Text>
              <Text style={styles.statLabel}>Pending Requests</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statCard}
              activeOpacity={0.85}
              onPress={() => router.push("/(mechanic)/jobs" as any)}
            >
              <View style={styles.statIconBox}>
                <Ionicons
                  name="build-outline"
                  size={18}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.statValue}>
                {counts.accepted + counts.ongoing}
              </Text>
              <Text style={styles.statLabel}>Active Jobs</Text>
            </TouchableOpacity>

            <View style={styles.statCard}>
              <View style={styles.statIconBox}>
                <Ionicons
                  name="checkmark-done-outline"
                  size={18}
                  color={COLORS.success}
                />
              </View>
              <Text style={styles.statValue}>{counts.completed_today}</Text>
              <Text style={styles.statLabel}>Completed Today</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconBox}>
                <Ionicons
                  name="trophy-outline"
                  size={18}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.statValue}>{counts.total_completed}</Text>
              <Text style={styles.statLabel}>All-Time Completed</Text>
            </View>
          </View>

          {/* Pinned Active Consultation */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>CURRENT ASSIGNMENT</Text>
              <Text style={styles.sectionTitle}>Active Job</Text>
            </View>
          </View>

          {activeJob ? (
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

                <Text style={styles.sectionEyebrow}>#{activeJob.id}</Text>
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
                  .join(" · ") || "Registered Motorcycle"}
              </Text>

              <Text style={styles.activeIssue} numberOfLines={3}>
                {activeJob.issue_description}
              </Text>

              {activeJob.location_name ? (
                <View style={styles.activeLocationRow}>
                  <Ionicons
                    name="location-outline"
                    size={16}
                    color={COLORS.accentPurple}
                  />
                  <Text style={styles.activeLocationText} numberOfLines={1}>
                    {activeJob.location_name}
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={styles.activeActionBtn}
                activeOpacity={0.85}
                onPress={() =>
                  router.push(`/consultation/${activeJob.id}` as any)
                }
              >
                <Text style={styles.activeActionText}>Open Job Details</Text>
                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color={COLORS.primary}
                />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={34}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyTitle}>No active job right now</Text>
              <Text style={styles.emptySubtitle}>
                {counts.pending > 0
                  ? `You have ${counts.pending} pending request${counts.pending === 1 ? "" : "s"} waiting on your Job Board.`
                  : "Stay online to catch incoming roadside and maintenance requests."}
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
