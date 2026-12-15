import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    FlatList,
    Image,
    RefreshControl,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { useChat } from "../../context/ChatContext";
import { styles } from "../../styles/chatInbox.styles";
import { ConversationItem, ConversationType } from "../../types/chat";

type FilterTab = "all" | ConversationType;

function getInitials(name?: string | null): string {
  if (!name) return "RB";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "RB";
}

function formatMessengerTime(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m`;

  const isSameDay = date.toDateString() === now.toDateString();
  if (isSameDay) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "short" });
  }

  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function MessagesTabScreen() {
  const router = useRouter();
  const { conversations, connectionState, refreshInbox } = useChat();

  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshInbox();
    }, [refreshInbox]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshInbox();
    setRefreshing(false);
  };

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (!q) return true;

      const name = item.other_participant?.name?.toLowerCase() ?? "";
      const title = item.context?.title?.toLowerCase() ?? "";
      const preview = item.last_message_preview?.toLowerCase() ?? "";
      return name.includes(q) || title.includes(q) || preview.includes(q);
    });
  }, [conversations, filter, search]);

  const isLive = connectionState === "connected";

  const renderItem = ({ item }: { item: ConversationItem }) => {
    const hasUnread = item.unread_count > 0;
    const isShop = item.type === "marketplace";
    const name = item.other_participant?.name || "Rider Buddy User";
    const avatarUrl = item.other_participant?.avatar_path;

    return (
      <TouchableOpacity
        style={[styles.threadCard, hasUnread && styles.threadCardUnread]}
        activeOpacity={0.82}
        onPress={() => router.push(`/chat/${item.id}` as never)}
      >
        <View style={styles.avatarWrap}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitials}>{getInitials(name)}</Text>
            </View>
          )}
          <View style={[styles.typeBadgeDot, isShop && styles.typeBadgeShop]}>
            <Ionicons
              name={isShop ? "storefront" : "construct"}
              size={10}
              color={isShop ? COLORS.textLight : COLORS.darkBg}
            />
          </View>
        </View>

        <View style={styles.threadBody}>
          <View style={styles.threadTopRow}>
            <Text
              style={[
                styles.participantName,
                hasUnread && styles.participantNameUnread,
              ]}
              numberOfLines={1}
            >
              {name}
            </Text>
            <Text
              style={[styles.timeLabel, hasUnread && styles.timeLabelUnread]}
            >
              {formatMessengerTime(item.last_message_at || item.created_at)}
            </Text>
          </View>

          <Text style={styles.contextLine} numberOfLines={1}>
            {isShop ? "Marketplace" : "Roadside SOS"} •{" "}
            {item.context?.title || "Active Thread"}
          </Text>

          <View style={styles.previewRow}>
            <Text
              style={[
                styles.previewText,
                hasUnread && styles.previewTextUnread,
              ]}
              numberOfLines={1}
            >
              {item.last_message_preview || "Tap to start chatting"}
            </Text>

            {hasUnread ? (
              <View style={styles.unreadPill}>
                <Text style={styles.unreadPillText}>
                  {item.unread_count > 99 ? "99+" : item.unread_count}
                </Text>
              </View>
            ) : item.is_locked ? (
              <View style={styles.lockedTag}>
                <Ionicons
                  name="lock-closed"
                  size={11}
                  color={COLORS.textMuted}
                />
                <Text style={styles.lockedTagText}>Closed</Text>
              </View>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Tab Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setSidebarVisible(true)}
            accessibilityLabel="Open navigation menu"
            activeOpacity={0.8}
          >
            <Ionicons name="menu-outline" size={22} color={COLORS.textDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chats</Text>
        </View>

        <View style={styles.statusPill}>
          <View style={[styles.statusDot, isLive && styles.statusDotLive]} />
          <Text style={styles.statusText}>{isLive ? "Live" : "Syncing"}</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search mechanics, sellers, or parts"
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {(
          [
            { key: "all", label: "All" },
            { key: "consultation", label: "SOS & Repairs" },
            { key: "marketplace", label: "Marketplace" },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilter(tab.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterChipText,
                  active && styles.filterChipTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.accentPurple}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={30}
                color={COLORS.accentPurple}
              />
            </View>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptySubtitle}>
              Chats with your roadside mechanics and Marketplace part sellers
              will appear here in real time.
            </Text>
          </View>
        }
      />

      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </SafeAreaView>
  );
}
