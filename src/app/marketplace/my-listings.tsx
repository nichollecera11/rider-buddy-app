import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    deletePartListing,
    fetchMyListings,
    updatePartListingStatus,
} from "../../api/marketplace";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { myListingsStyles as styles } from "../../styles/myListings.styles";
import type { MarketplacePart, MyListingsMeta } from "../../types/marketplace";

type StatusFilter = "all" | "available" | "sold";

export default function MyListingsScreen() {
  const { capabilities } = useAuth();

  const [listings, setListings] = useState<MarketplacePart[]>([]);
  const [meta, setMeta] = useState<MyListingsMeta>({
    seller_type: "none",
    active_count: 0,
    max_active_listings: 5,
    is_unlimited: false,
    can_post: false,
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadListings = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const res = await fetchMyListings();
      setListings(res.data);
      setMeta(res.meta);
    } catch {
      Alert.alert(
        "Unable to Load Listings",
        "Pull down to refresh your marketplace listings.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadListings(false);
    }, [loadListings]),
  );

  const filteredListings = useMemo(() => {
    if (statusFilter === "all") return listings;
    return listings.filter((item) => item.status === statusFilter);
  }, [listings, statusFilter]);

  const handleOpenPost = () => {
    if (
      !meta.is_unlimited &&
      meta.max_active_listings !== null &&
      meta.active_count >= meta.max_active_listings
    ) {
      Alert.alert(
        "Listing Limit Reached",
        `You have ${meta.active_count}/${meta.max_active_listings} active listings. Mark an item as sold, delete one, or upgrade to a Partner Motor Shop for unlimited listings.`,
      );
      return;
    }

    if (
      !capabilities.is_admin &&
      !capabilities.is_official_partner_shop &&
      !capabilities.can_post_marketplace_listing
    ) {
      Alert.alert(
        "Verify Your Rider ID First",
        "Complete your profile and verify your government ID before posting on Rider Buy & Sell.",
        [
          { text: "Later", style: "cancel" },
          {
            text: "Verify Now",
            onPress: () => router.push("/profile/edit" as any),
          },
        ],
      );
      return;
    }

    router.push("/marketplace/sell" as any);
  };

  const handleToggleStatus = async (item: MarketplacePart) => {
    const nextStatus = item.status === "sold" ? "available" : "sold";

    try {
      setBusyId(item.id);
      await updatePartListingStatus(item.id, nextStatus);
      await loadListings(true);
    } catch (err: any) {
      Alert.alert(
        "Status Update Failed",
        err?.response?.data?.message || "Could not update listing status.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (item: MarketplacePart) => {
    Alert.alert(
      "Delete Listing?",
      `Permanently remove "${item.part_name}" from Rider Buddy Marketplace?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setBusyId(item.id);
              await deletePartListing(item.id);
              await loadListings(true);
            } catch (err: any) {
              Alert.alert(
                "Delete Failed",
                err?.response?.data?.message || "Could not delete listing.",
              );
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  const quotaRatio =
    meta.is_unlimited || !meta.max_active_listings
      ? 1
      : Math.min(1, meta.active_count / meta.max_active_listings);

  const renderItem = ({ item }: { item: MarketplacePart }) => {
    const thumb = item.main_image || item.images?.[0]?.url || null;
    const isSold = item.status === "sold";
    const isBusy = busyId === item.id;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.cardTop}
          onPress={() =>
            router.push({
              pathname: "/marketplace/[id]",
              params: { id: String(item.id) },
            })
          }
        >
          <View style={styles.thumbBox}>
            {thumb ? (
              <Image
                source={{ uri: thumb }}
                style={styles.thumbImg}
                resizeMode="cover"
              />
            ) : (
              <Ionicons
                name="cube-outline"
                size={26}
                color={COLORS.accentPurple}
              />
            )}
          </View>

          <View style={styles.cardInfo}>
            <View style={styles.statusRow}>
              <View
                style={isSold ? styles.statusPillSold : styles.statusPillLive}
              >
                <Text
                  style={isSold ? styles.statusTextSold : styles.statusTextLive}
                >
                  {isSold ? "Sold" : "Live"}
                </Text>
              </View>
              {item.is_open_for_swap && (
                <View style={styles.swapMiniPill}>
                  <Text style={styles.swapMiniText}>Swap OK</Text>
                </View>
              )}
            </View>

            <Text style={styles.partName} numberOfLines={1}>
              {item.part_name}
            </Text>
            <Text style={styles.partPrice}>{item.price.formatted}</Text>
            <Text style={styles.partMeta} numberOfLines={1}>
              {[item.condition, item.category, item.posted_at]
                .filter(Boolean)
                .join(" • ")}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isBusy}
            style={styles.actionBtnPrimary}
            onPress={() => handleToggleStatus(item)}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color={COLORS.accentPurple} />
            ) : (
              <>
                <Ionicons
                  name={isSold ? "refresh-outline" : "checkmark-done-outline"}
                  size={15}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.actionBtnPrimaryText}>
                  {isSold ? "Relist Item" : "Mark Sold"}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isBusy}
            style={styles.actionBtnOutline}
            onPress={() =>
              router.push({
                pathname: "/marketplace/sell" as any,
                params: { editId: String(item.id) },
              })
            }
          >
            <Ionicons name="create-outline" size={14} color={COLORS.textDark} />
            <Text style={styles.actionBtnOutlineText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isBusy}
            style={styles.actionBtnDanger}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Listings</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.postBtn}
          onPress={handleOpenPost}
        >
          <Ionicons name="add" size={16} color={COLORS.primary} />
          <Text style={styles.postBtnText}>Post Item</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={loading ? [] : filteredListings}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
            tintColor={COLORS.accentPurple}
            colors={[COLORS.accentPurple]}
          />
        }
        ListHeaderComponent={
          <View>
            {/* Active Listing Quota Card */}
            <View style={styles.quotaCard}>
              <View style={styles.quotaTopRow}>
                <Text style={styles.quotaTitle}>
                  {meta.is_unlimited
                    ? "Official Partner Catalog"
                    : "Rider Listing Slots"}
                </Text>
                <View style={styles.quotaBadge}>
                  <Text style={styles.quotaBadgeText}>
                    {meta.is_unlimited
                      ? `${meta.active_count} Active (Unlimited)`
                      : `${meta.active_count} / ${meta.max_active_listings ?? 5} Active`}
                  </Text>
                </View>
              </View>

              {!meta.is_unlimited && (
                <View style={styles.quotaBarTrack}>
                  <View
                    style={[
                      styles.quotaBarFill,
                      { width: `${Math.round(quotaRatio * 100)}%` },
                    ]}
                  />
                </View>
              )}

              <Text style={styles.quotaHint}>
                {meta.is_unlimited
                  ? "Your Partner Motor Shop has unlimited catalog slots and formal in-app checkout."
                  : "Marking sold items frees up your slots immediately. Own a motor shop? Upgrade under CDO Shops for unlimited listings."}
              </Text>
            </View>

            {/* Filter Pills */}
            <View style={styles.filterRow}>
              {(
                [
                  { key: "all", label: `All (${listings.length})` },
                  {
                    key: "available",
                    label: `Live (${listings.filter((l) => l.status === "available").length})`,
                  },
                  {
                    key: "sold",
                    label: `Sold (${listings.filter((l) => l.status === "sold").length})`,
                  },
                ] as { key: StatusFilter; label: string }[]
              ).map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[
                      styles.filterPill,
                      active && styles.filterPillActive,
                    ]}
                    onPress={() => setStatusFilter(tab.key)}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        active && styles.filterPillTextActive,
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.accentPurple} />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons
                name="pricetag-outline"
                size={34}
                color={COLORS.accentPurple}
              />
              <Text style={styles.emptyTitle}>No listings here yet</Text>
              <Text style={styles.emptySub}>
                Have spare motorcycle parts, stock exhausts, or riding gear?
                Post them for free on CDO Rider Buy & Sell.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.emptyCta}
                onPress={handleOpenPost}
              >
                <Ionicons name="add-circle" size={17} color={COLORS.primary} />
                <Text style={styles.emptyCtaText}>Post Your First Item</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
