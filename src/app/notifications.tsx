import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../constants/theme";
import { useNotifications } from "../context/NotificationContext";
import { styles } from "../styles/notifications.styles";
import {
    AppNotificationItem,
    NotificationCategory,
} from "../types/notification";

type FilterValue = "all" | NotificationCategory;

const FILTERS: { key: FilterValue; label: string }[] = [
  { key: "all", label: "All" },
  { key: "emergency", label: "SOS & Jobs" },
  { key: "kyc", label: "KYC & LTO" },
  { key: "system", label: "System" },
];

function formatRelativeTime(isoDate?: string | null): string {
  if (!isoDate) return "";
  const ms = Date.now() - Date.parse(isoDate);
  if (!Number.isFinite(ms) || ms < 0) return "Just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  });
}

function getCategoryMeta(category: NotificationCategory): {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
} {
  switch (category) {
    case "emergency":
      return {
        label: "SOS & Rescue",
        icon: "flash",
        color: COLORS.danger,
      };
    case "kyc":
      return {
        label: "Verification",
        icon: "shield-checkmark",
        color: COLORS.success,
      };
    default:
      return {
        label: "System",
        icon: "notifications",
        color: COLORS.accentPurple,
      };
  }
}

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    loading,
    refreshNotifications,
    markRead,
    markAllRead,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const filtered = useMemo(() => {
    if (activeFilter === "all") return notifications;
    return notifications.filter((item) => item.category === activeFilter);
  }, [notifications, activeFilter]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)");
  };

  const handlePressItem = (item: AppNotificationItem) => {
    if (!item.is_read) {
      void markRead(item.id);
    }
    if (item.action_route) {
      router.push(item.action_route as never);
    }
  };

  const renderItem = ({ item }: { item: AppNotificationItem }) => {
    const meta = getCategoryMeta(item.category);
    const isEmergency = item.category === "emergency";
    const isKyc = item.category === "kyc";

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => handlePressItem(item)}
        style={[styles.card, !item.is_read && styles.cardUnread]}
      >
        <View
          style={[
            styles.iconBox,
            isEmergency && styles.iconBoxEmergency,
            isKyc && styles.iconBoxKyc,
          ]}
        >
          <Ionicons name={meta.icon} size={20} color={meta.color} />
        </View>

        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Text
              style={[
                styles.categoryTag,
                isEmergency && styles.categoryTagEmergency,
                isKyc && styles.categoryTagKyc,
              ]}
            >
              {meta.label}
            </Text>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>
                {formatRelativeTime(item.created_at)}
              </Text>
              {!item.is_read ? <View style={styles.unreadDot} /> : null}
            </View>
          </View>

          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardMessage}>{item.body}</Text>

          {item.action_route ? (
            <View style={styles.actionRow}>
              <Text style={styles.actionText}>View details</Text>
              <Ionicons
                name="chevron-forward"
                size={13}
                color={COLORS.accentPurple}
              />
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Go back"
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerEyebrow}>INBOX</Text>
            <Text style={styles.headerTitle}>Notifications</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={unreadCount === 0}
          onPress={() => void markAllRead()}
          style={[
            styles.markAllBtn,
            unreadCount === 0 && styles.markAllBtnDisabled,
          ]}
        >
          <Ionicons
            name="checkmark-done"
            size={14}
            color={COLORS.accentPurple}
          />
          <Text style={styles.markAllText}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              activeOpacity={0.85}
              onPress={() => setActiveFilter(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Feed */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void refreshNotifications()}
            tintColor={COLORS.accentPurple}
            colors={[COLORS.accentPurple]}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="large" color={COLORS.accentPurple} />
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="notifications-off-outline"
                  size={30}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.emptyTitle}>You&apos;re all caught up</Text>
              <Text style={styles.emptySubtitle}>
                SOS rescue updates, KYC approvals, and LTO alerts will appear
                here in real time.
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
