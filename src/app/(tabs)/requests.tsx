import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import client from "../../api/client";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { requestsStyles as styles } from "../../styles/requests.styles";

type Consultation = {
  id: number;
  status: string;
  consultation_type?: string;
  issue_description?: string;
  mechanic_id?: number;
  mechanic?: {
    id: number;
    name?: string;
    specialization?: string;
    shop_name?: string;
  } | null;
  review?: {
    id: number;
    rating: number;
    headline?: string | null;
    comment?: string | null;
  } | null;
  created_at?: string;
};

type FilterTab = "all" | "active" | "completed" | "cancelled";

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function RequestsScreen() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const router = useRouter();
  const [requests, setRequests] = useState<Consultation[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await client.get("/consultations");
      const payload = response.data;

      const records = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.data?.data)
          ? payload.data.data
          : null;

      if (!records) {
        throw new Error("Unexpected consultations response format.");
      }

      setRequests(records);
    } catch {
      setError("Couldn't load your requests. Check your connection and retry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadRequests();
    }, [loadRequests]),
  );

  const filteredRequests = useMemo(() => {
    if (activeFilter === "all") return requests;

    return requests.filter((item) => {
      const normalized = item.status.toLowerCase();
      if (activeFilter === "active") {
        return ["pending", "accepted", "ongoing"].includes(normalized);
      }
      if (activeFilter === "completed") {
        return normalized === "completed";
      }
      return ["cancelled", "canceled"].includes(normalized);
    });
  }, [requests, activeFilter]);

  const statusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "accepted":
        return COLORS.accentPurple;
      case "ongoing":
        return COLORS.success;
      case "pending":
        return COLORS.warning;
      case "completed":
        return COLORS.accentPurple;
      case "cancelled":
      case "canceled":
        return COLORS.danger;
      default:
        return COLORS.textMuted;
    }
  };

  const formatCreatedAt = (rawDate?: string) => {
    if (!rawDate) return "";
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return rawDate;
    return parsed.toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            onPress={() => setSidebarVisible(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu-outline" size={22} color={COLORS.textDark} />
          </TouchableOpacity>

          <View style={styles.headerTextGroup}>
            <Text style={styles.headerEyebrow}>SERVICE ACTIVITY</Text>
            <Text style={styles.headerTitle} numberOfLines={1}>
              My Requests
            </Text>
          </View>
        </View>

        {!loading && requests.length > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{requests.length} TOTAL</Text>
          </View>
        )}
      </View>

      <Text style={styles.headerSubtitle}>
        Track your roadside assistance and diagnostic requests
      </Text>

      {/* FILTER CHIPS */}
      {!loading && !error && requests.length > 0 && (
        <View style={styles.filterRow}>
          {FILTER_TABS.map((tab) => {
            const isSelected = activeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.85}
                onPress={() => setActiveFilter(tab.key)}
                style={[
                  styles.filterChip,
                  isSelected && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* BODY */}
      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
          <Text style={styles.loadingText}>Loading your requests...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorCard}>
          <Ionicons
            name="cloud-offline-outline"
            size={34}
            color={COLORS.danger}
          />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => void loadRequests()}
            style={styles.retryBtn}
          >
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadRequests(true)}
              tintColor={COLORS.accentPurple}
              colors={[COLORS.accentPurple]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="receipt-outline"
                  size={28}
                  color={COLORS.accentPurple}
                />
              </View>

              <Text style={styles.emptyTitle}>
                {activeFilter === "all"
                  ? "No requests yet"
                  : `No ${activeFilter} requests`}
              </Text>

              <Text style={styles.emptySubtitle}>
                {activeFilter === "all"
                  ? "Need help on the road? Submit an SOS or diagnostic request to connect with a nearby mechanic."
                  : "Switch filter tabs above to view your other service requests."}
              </Text>

              {activeFilter === "all" && (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => router.push("/(tabs)/consults")}
                  style={styles.emptyActionBtn}
                >
                  <Ionicons name="flash" size={16} color={COLORS.darkBg} />
                  <Text style={styles.emptyActionBtnText}>
                    Request Roadside Help
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
          renderItem={({ item }) => {
            const badgeColor = statusColor(item.status);
            const isSos =
              item.consultation_type?.toLowerCase().includes("sos") ||
              item.consultation_type?.toLowerCase().includes("emergency");

            const mechanicSubline = [
              item.mechanic?.specialization,
              item.mechanic?.shop_name,
            ]
              .filter(Boolean)
              .join(" • ");

            return (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: "/consultation/[id]",
                    params: { id: String(item.id) },
                  })
                }
                style={styles.card}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.cardTitleGroup}>
                    <Text style={styles.requestId}>Request #{item.id}</Text>

                    <View
                      style={[styles.typePill, isSos && styles.typePillSos]}
                    >
                      <Text
                        style={[
                          styles.typePillText,
                          isSos && styles.typePillTextSos,
                        ]}
                      >
                        {item.consultation_type ?? "Consultation"}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: `${badgeColor}18` },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: badgeColor },
                      ]}
                    />
                    <Text style={[styles.statusText, { color: badgeColor }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.issueDescription} numberOfLines={3}>
                  {item.issue_description || "No issue description provided."}
                </Text>

                {/* ASSIGNED MECHANIC */}
                <View style={styles.mechanicBox}>
                  <View style={styles.mechanicIconBox}>
                    <Ionicons
                      name={
                        item.mechanic?.name
                          ? "construct-outline"
                          : "time-outline"
                      }
                      size={18}
                      color={COLORS.accentPurple}
                    />
                  </View>

                  <View style={styles.mechanicInfo}>
                    <Text style={styles.mechanicLabel}>Assigned Mechanic</Text>
                    <Text style={styles.mechanicName}>
                      {item.mechanic?.name || "Awaiting mechanic assignment"}
                    </Text>
                    {mechanicSubline ? (
                      <Text style={styles.mechanicMeta} numberOfLines={1}>
                        {mechanicSubline}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {/* FOOTER */}
                {/* FOOTER */}
                <View style={styles.cardFooter}>
                  <View style={styles.dateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={13}
                      color={COLORS.textMuted}
                    />
                    <Text style={styles.dateText}>
                      {formatCreatedAt(item.created_at) || "Recently created"}
                    </Text>
                  </View>

                  <View style={styles.footerRightGroup}>
                    {item.status.toLowerCase() === "completed" &&
                      (item.review ? (
                        <View style={styles.ratedPill}>
                          <Ionicons
                            name="star"
                            size={12}
                            color={COLORS.accentPurple}
                          />
                          <Text style={styles.ratedPillText}>
                            Rated {Number(item.review.rating).toFixed(1)}
                          </Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          activeOpacity={0.85}
                          onPress={() =>
                            router.push({
                              pathname: "/consultation/[id]",
                              params: {
                                id: String(item.id),
                                focusReview: "1",
                              },
                            })
                          }
                          style={styles.ratePill}
                        >
                          <Ionicons
                            name="star"
                            size={12}
                            color={COLORS.darkBg}
                          />
                          <Text style={styles.ratePillText}>Rate</Text>
                        </TouchableOpacity>
                      ))}

                    <View style={styles.detailsLinkRow}>
                      <Text style={styles.detailsLinkText}>View Details</Text>
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={COLORS.accentPurple}
                      />
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </SafeAreaView>
  );
}
