import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import {
  type ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  applyPartnerShop,
  fetchCategories,
  fetchPartnerSellers,
  fetchParts,
} from "../../api/marketplace";
import { fetchMotorcycles } from "../../api/motorcycles";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { shopStyles as styles } from "../../styles/shop.styles";
import type {
  ListingSourceFilter,
  ListingTypeFilter,
  MarketplaceCategory,
  MarketplacePart,
  PartnerSeller,
} from "../../types/marketplace";
import type { Motorcycle } from "../../types/motorcycle";

function getCategoryIcon(slug: string): keyof typeof Ionicons.glyphMap {
  if (slug.includes("oil") || slug.includes("fluid")) return "water-outline";
  if (slug.includes("cvt") || slug.includes("drive")) return "cog-outline";
  if (slug.includes("brake") || slug.includes("suspension"))
    return "disc-outline";
  if (slug.includes("tire") || slug.includes("tube")) return "ellipse-outline";
  if (slug.includes("battery") || slug.includes("electrical")) {
    return "flash-outline";
  }
  if (
    slug.includes("gear") ||
    slug.includes("helmet") ||
    slug.includes("accessor")
  ) {
    return "shield-outline";
  }
  return "construct-outline";
}

function formatMarketplacePrice(part: MarketplacePart): string {
  const raw = Number(part.price?.raw ?? 0);
  if (!Number.isFinite(raw)) return part.price?.formatted ?? "\u20B10";
  const hasCents = raw % 1 !== 0;
  return `\u20B1${raw.toLocaleString("en-PH", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

export default function ShopScreen() {
  const { user, capabilities, sellerProfile, refreshMe } = useAuth();
  const searchInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [sidebarVisible, setSidebarVisible] = useState(false);

  // Storefront data
  const [parts, setParts] = useState<MarketplacePart[]>([]);
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [sellers, setSellers] = useState<PartnerSeller[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);

  // Active filters
  const [listingSource, setListingSource] =
    useState<ListingSourceFilter>("all");
  const [onlySwappable, setOnlySwappable] = useState(false);
  const [listingType, setListingType] = useState<ListingTypeFilter>("all");
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [selectedSellerId, setSelectedSellerId] = useState<number | null>(null);
  const [activeBikeIndex, setActiveBikeIndex] = useState(0);
  const [onlyFitsBike, setOnlyFitsBike] = useState(false);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Bottom sheets
  const [categoriesSheetVisible, setCategoriesSheetVisible] = useState(false);
  const [shopsSheetVisible, setShopsSheetVisible] = useState(false);
  const [partnerModalVisible, setPartnerModalVisible] = useState(false);

  // Partner shop application form
  const [shopName, setShopName] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [shopContact, setShopContact] = useState("");
  const [permitNo, setPermitNo] = useState("");
  const [shopDescription, setShopDescription] = useState("");
  const [hasDelivery, setHasDelivery] = useState(false);
  const [is247, setIs247] = useState(false);
  const [submittingPartner, setSubmittingPartner] = useState(false);

  const activeBike = motorcycles[activeBikeIndex] ?? null;
  const canSellItems =
    capabilities.is_admin ||
    capabilities.is_official_partner_shop ||
    capabilities.can_post_marketplace_listing;

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const selectedSeller = useMemo(
    () => sellers.find((s) => s.id === selectedSellerId) ?? null,
    [sellers, selectedSellerId],
  );

  // Debounce search typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Load categories, verified CDO shops, and user garage bikes
  const loadReferenceData = useCallback(async () => {
    const [catsResult, sellersResult, bikesResult] = await Promise.allSettled([
      fetchCategories(),
      fetchPartnerSellers(),
      fetchMotorcycles(),
    ]);

    if (catsResult.status === "fulfilled") {
      setCategories(catsResult.value);
    }
    if (sellersResult.status === "fulfilled") {
      setSellers(sellersResult.value);
    }
    if (bikesResult.status === "fulfilled") {
      const bikes = bikesResult.value;
      setMotorcycles(bikes);
      const mainIdx = bikes.findIndex((b) => b.is_main);
      setActiveBikeIndex(mainIdx >= 0 ? mainIdx : 0);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadReferenceData();
    }, [loadReferenceData]),
  );

  // Load parts feed whenever filters change
  const loadParts = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await fetchParts({
          listing_type: listingType,
          search: debouncedSearch || undefined,
          category_id: selectedCategoryId,
          seller_id: selectedSellerId,
          motorcycle_id: activeBike?.id ?? null,
          listing_source: listingSource,
          is_open_for_swap: onlySwappable || undefined,
          only_fits: onlyFitsBike && Boolean(activeBike),
          per_page: 40,
        });

        setParts(data);
      } catch {
        Alert.alert(
          "Unable to Load Marketplace",
          "Please check your connection and pull down to try again.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      listingType,
      debouncedSearch,
      selectedCategoryId,
      selectedSellerId,
      activeBike,
      listingSource,
      onlySwappable,
      onlyFitsBike,
    ],
  );

  useEffect(() => {
    void loadParts(false);
  }, [loadParts]);

  const handleRefresh = useCallback(async () => {
    await Promise.all([loadReferenceData(), loadParts(true), refreshMe()]);
  }, [loadReferenceData, loadParts, refreshMe]);

  const handlePressSell = () => {
    if (canSellItems) {
      router.push("/marketplace/sell" as any);
      return;
    }

    if (capabilities.rider_verification_status === "pending") {
      Alert.alert(
        "Verification Under Review",
        "Your Rider ID verification is currently being reviewed. Once approved, you can post up to 5 free listings.",
      );
      return;
    }

    Alert.alert(
      "Verify Your Rider ID First",
      "Complete your profile and verify your government ID to post items on Rider Buy & Sell.",
      [
        { text: "Later", style: "cancel" },
        {
          text: "Verify Now",
          onPress: () => router.push("/profile/edit" as any),
        },
      ],
    );
  };

  const handleToggleFitsBike = () => {
    if (!activeBike) {
      Alert.alert(
        "No Bike in Garage",
        "Register your motorcycle in My Garage to match compatible parts automatically.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Garage", onPress: () => router.push("/garage") },
        ],
      );
      return;
    }
    setOnlyFitsBike((prev) => !prev);
  };

  const cycleGarageBike = () => {
    if (motorcycles.length <= 1) {
      router.push("/garage");
      return;
    }
    setActiveBikeIndex((prev) => (prev + 1) % motorcycles.length);
  };

  const resetAllFilters = () => {
    setListingType("all");
    setSearchText("");
    setDebouncedSearch("");
    setSelectedCategoryId(null);
    setSelectedSellerId(null);
    setOnlyFitsBike(false);
    setListingSource("all");
    setOnlySwappable(false);
  };

  const handleOpenPartnerForm = () => {
    setShopAddress((prev) => prev || user?.address || "");
    setShopContact((prev) => prev || user?.phone || "");
    setShopsSheetVisible(false);
    setTimeout(() => setPartnerModalVisible(true), 220);
  };

  const handleSubmitPartnerShop = async () => {
    if (
      !shopName.trim() ||
      !shopAddress.trim() ||
      !shopContact.trim() ||
      !permitNo.trim()
    ) {
      Alert.alert(
        "Missing Details",
        "Please fill in Shop Name, Address, Contact Number, and Business Permit No.",
      );
      return;
    }

    try {
      const result = await applyPartnerShop({
        shop_name: shopName.trim(),
        address: shopAddress.trim(),
        contact_number: shopContact.trim(),
        business_permit_no: permitNo.trim(),
        description: shopDescription.trim() || undefined,
        has_delivery: hasDelivery,
        is_24_7: is247,
      });

      await refreshMe();

      setPartnerModalVisible(false);
      setShopName("");
      setShopAddress("");
      setShopContact("");
      setPermitNo("");
      setShopDescription("");
      setHasDelivery(false);
      setIs247(false);

      Alert.alert(
        result.upgraded ? "Partner Upgrade Submitted" : "Application Submitted",
        result.message,
      );
    } catch {
      Alert.alert(
        "Submission Failed",
        "Could not submit your shop application right now. Please try again.",
      );
    } finally {
      setSubmittingPartner(false);
    }
  };

  const hasActiveFilters =
    listingType !== "all" ||
    listingSource !== "all" ||
    Boolean(debouncedSearch) ||
    selectedCategoryId !== null ||
    selectedSellerId !== null ||
    onlyFitsBike ||
    onlySwappable;

  const feedTitle = selectedSeller
    ? selectedSeller.shop_name
    : selectedCategory
      ? selectedCategory.name
      : onlyFitsBike
        ? "Matched to your bike"
        : listingType === "motorcycle"
          ? "Motorcycles for Sale"
          : listingSource === "official"
            ? "Official Partner Shops"
            : listingSource === "rider"
              ? "Rider Buy & Sell"
              : "Today's picks";

  const renderPartTile = ({ item }: { item: MarketplacePart }) => {
    const thumbUrl = item.main_image || item.images?.[0]?.url || null;
    const isRiderListing = item.listing_source === "rider";
    const isMotorcycle = item.listing_type === "motorcycle";

    return (
      <Pressable
        style={({ pressed }) => [
          styles.gridTile,
          pressed && styles.gridTilePressed,
        ]}
        onPress={() =>
          router.push({
            pathname: "/marketplace/[id]",
            params: {
              id: String(item.id),
              ...(activeBike ? { motorcycleId: String(activeBike.id) } : {}),
            },
          })
        }
      >
        <View style={styles.tileImageWrap}>
          {thumbUrl ? (
            <Image
              source={{ uri: thumbUrl }}
              style={styles.tileImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.tileImagePlaceholder}>
              <Ionicons
                name="cube-outline"
                size={32}
                color={COLORS.accentPurple}
              />
            </View>
          )}

          {item.fits_garage_bike === true && item.in_stock && (
            <View style={styles.fitsOverlayBadge}>
              <Ionicons
                name="checkmark-circle"
                size={11}
                color={COLORS.primary}
              />
              <Text style={styles.fitsOverlayText}>Fits bike</Text>
            </View>
          )}

          {item.is_open_for_swap && item.in_stock && (
            <View style={styles.swapOverlayBadge}>
              <Text style={styles.swapOverlayText}>Swap OK</Text>
            </View>
          )}

          {isMotorcycle && item.in_stock && (
            <View style={styles.motoOverlayBadge}>
              <Ionicons
                name="bicycle-outline"
                size={10}
                color={COLORS.primary}
              />
              <Text style={styles.motoOverlayText}>
                {item.motorcycle_specs?.year_model
                  ? String(item.motorcycle_specs.year_model)
                  : "Moto"}
              </Text>
            </View>
          )}

          {!item.in_stock && (
            <View style={styles.outOfStockOverlay}>
              <View style={styles.outOfStockPill}>
                <Text style={styles.outOfStockText}>Sold out</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.tileCaption}>
          <View style={styles.tilePriceRow}>
            <Text style={styles.tilePrice} numberOfLines={1}>
              {formatMarketplacePrice(item)}
            </Text>
            {item.is_negotiable && (
              <View style={styles.negoTag}>
                <Text style={styles.negoTagText}>Nego</Text>
              </View>
            )}
          </View>

          <Text style={styles.tileTitle} numberOfLines={1}>
            {item.part_name}
          </Text>

          <View style={styles.tileShopMetaRow}>
            <Text style={styles.tileShopMeta} numberOfLines={1}>
              {isMotorcycle
                ? [
                    item.motorcycle_specs?.engine_cc
                      ? `${item.motorcycle_specs.engine_cc}cc`
                      : null,
                    item.motorcycle_specs?.odometer_km != null
                      ? `${item.motorcycle_specs.odometer_km.toLocaleString("en-PH")} km`
                      : null,
                    item.location || "CDO",
                  ]
                    .filter(Boolean)
                    .join(" \u2022 ")
                : isRiderListing
                  ? `${item.condition} \u2022 ${item.location || "CDO"}`
                  : item.seller_info?.shop_name || "CDO Partner Shop"}
            </Text>
            {!isRiderListing && item.seller_info?.is_verified && (
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={COLORS.success}
              />
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  const listHeader = useMemo(
    () => (
      <View>
        <View style={styles.sourceSegmentWrap}>
          {(
            [
              { key: "all", label: "All Items" },
              { key: "motorcycle", label: "Motorcycles" },
              { key: "part", label: "Parts & Gear" },
            ] as const
          ).map((tab) => {
            const active = listingType === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.85}
                style={[
                  styles.sourceSegmentBtn,
                  active && styles.sourceSegmentBtnActive,
                ]}
                onPress={() => setListingType(tab.key)}
              >
                <Text
                  style={[
                    styles.sourceSegmentText,
                    active && styles.sourceSegmentTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {/* FB Marketplace Quick Action Pills */}
        <View style={styles.actionPillsRow}>
          {/* 1. Categories Pill (Always visible) */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.actionPill,
              selectedCategoryId !== null && styles.actionPillActive,
            ]}
            onPress={() => setCategoriesSheetVisible(true)}
          >
            <Ionicons
              name="grid-outline"
              size={15}
              color={
                selectedCategoryId !== null ? COLORS.textLight : COLORS.textDark
              }
            />
            <Text
              style={[
                styles.actionPillText,
                selectedCategoryId !== null && styles.actionPillTextActive,
              ]}
              numberOfLines={1}
            >
              Categories
            </Text>
          </TouchableOpacity>

          {/* 2. Middle Pill: Open Swap (Rider tab) OR CDO Shops (All / Official tabs) */}
          {listingSource === "rider" ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.actionPill,
                onlySwappable && styles.actionPillFitActive,
              ]}
              onPress={() => setOnlySwappable((prev) => !prev)}
            >
              <Ionicons
                name="swap-horizontal-outline"
                size={15}
                color={onlySwappable ? COLORS.darkBg : COLORS.textDark}
              />
              <Text
                style={[
                  styles.actionPillText,
                  onlySwappable && styles.actionPillTextFitActive,
                ]}
                numberOfLines={1}
              >
                Open Swap
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.actionPill,
                selectedSellerId !== null && styles.actionPillActive,
              ]}
              onPress={() => setShopsSheetVisible(true)}
            >
              <Ionicons
                name="storefront-outline"
                size={15}
                color={
                  selectedSellerId !== null ? COLORS.textLight : COLORS.textDark
                }
              />
              <Text
                style={[
                  styles.actionPillText,
                  selectedSellerId !== null && styles.actionPillTextActive,
                ]}
                numberOfLines={1}
              >
                CDO Shops
              </Text>
            </TouchableOpacity>
          )}

          {/* 3. Fits Bike Pill (Always visible) */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.actionPill,
              onlyFitsBike && styles.actionPillFitActive,
            ]}
            onPress={handleToggleFitsBike}
          >
            <Ionicons
              name={onlyFitsBike ? "checkmark-circle" : "bicycle-outline"}
              size={15}
              color={onlyFitsBike ? COLORS.darkBg : COLORS.textDark}
            />
            <Text
              style={[
                styles.actionPillText,
                onlyFitsBike && styles.actionPillTextFitActive,
              ]}
              numberOfLines={1}
            >
              Fits Bike
            </Text>
          </TouchableOpacity>
        </View>

        {/* Compact Active Bike Strip (only appears when Fits Bike is active) */}
        {onlyFitsBike && activeBike && (
          <View style={styles.activeBikeStrip}>
            <View style={styles.activeBikeLeft}>
              <Ionicons name="bicycle" size={15} color={COLORS.accentPurple} />
              <Text style={styles.activeBikeText} numberOfLines={1}>
                Matching:{" "}
                <Text style={styles.activeBikeName}>
                  {activeBike.brand?.name} {activeBike.model}
                </Text>
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.switchBikeBtn}
              onPress={cycleGarageBike}
            >
              <Ionicons
                name="swap-horizontal"
                size={12}
                color={COLORS.accentPurple}
              />
              <Text style={styles.switchBikeBtnText}>
                {motorcycles.length > 1 ? "Switch" : "Garage"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Horizontal Category Strip for 1-Tap Window Shopping */}
        {listingType !== "motorcycle" && categories.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryScrollContent}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.categoryChip,
                selectedCategoryId === null && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategoryId(null)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategoryId === null && styles.categoryChipTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>

            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.8}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipActive,
                  ]}
                  onPress={() =>
                    setSelectedCategoryId(isSelected ? null : cat.id)
                  }
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      isSelected && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Active Shop Filter Chip */}
        {selectedSeller && (
          <View style={styles.activeFilterBar}>
            <Text style={styles.activeFilterText} numberOfLines={1}>
              Shop: {selectedSeller.shop_name}
            </Text>
            <TouchableOpacity onPress={() => setSelectedSellerId(null)}>
              <Text style={styles.clearFilterText}>Clear</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* FB Marketplace Anchor: "Today's picks" + Location */}
        <View style={styles.picksHeader}>
          <Text style={styles.picksTitle} numberOfLines={1}>
            {feedTitle}
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.locationBtn}
            onPress={() => setShopsSheetVisible(true)}
          >
            <Ionicons
              name="location-sharp"
              size={14}
              color={COLORS.accentPurple}
            />
            <Text style={styles.locationText}>Cagayan de Oro</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [
      listingType,
      listingSource,
      onlySwappable,
      selectedCategoryId,
      selectedSellerId,
      onlyFitsBike,
      activeBike,
      motorcycles.length,
      categories,
      selectedSeller,
      feedTitle,
    ],
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Fixed FB Marketplace Top Header + Search */}
      <View style={styles.topChrome}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              accessibilityLabel="Open navigation menu"
              onPress={() => setSidebarVisible(true)}
              style={styles.menuBtn}
            >
              <Ionicons name="menu-outline" size={22} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text
              style={styles.headerTitle}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              Marketplace
            </Text>
          </View>

          <View style={styles.headerActions}>
            {/* <TouchableOpacity
              accessibilityLabel="Focus search"
              style={styles.iconCircleBtn}
              onPress={() => searchInputRef.current?.focus()}
            >
              <Ionicons
                name="search-outline"
                size={19}
                color={COLORS.textDark}
              />
            </TouchableOpacity> */}
            <View style={styles.headerActions}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.sellHeaderBtn}
                onPress={handlePressSell}
              >
                <Ionicons name="add-circle" size={16} color={COLORS.darkBg} />
                <Text style={styles.sellHeaderBtnText}>Sell</Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityLabel="My listings"
                style={styles.iconCircleBtn}
                onPress={() => router.push("/marketplace/my-listings" as any)}
              >
                <Ionicons
                  name="pricetag-outline"
                  size={18}
                  color={COLORS.textDark}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              accessibilityLabel="My orders"
              style={[styles.iconCircleBtn, styles.iconCircleBtnDark]}
              onPress={() => router.push("/marketplace/orders")}
            >
              <Ionicons
                name="receipt-outline"
                size={18}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchWrap}>
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={18}
              color={COLORS.textMuted}
            />
            <TextInput
              ref={searchInputRef}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search parts, accessories, brands..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText("")}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Main 2-Column Window-Shopping Grid */}
      <FlatList
        data={loading ? [] : parts}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderPartTile}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.accentPurple}
            colors={[COLORS.accentPurple]}
          />
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.accentPurple} />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons
                name="search-outline"
                size={32}
                color={COLORS.accentPurple}
              />
              <Text style={styles.emptyTitle}>No items found</Text>
              <Text style={styles.emptySubtitle}>
                Try another keyword, switch category, or browse all CDO motor
                shops.
              </Text>
              {hasActiveFilters && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.resetFilterBtn}
                  onPress={resetAllFilters}
                >
                  <Text style={styles.resetFilterBtnText}>
                    Reset All Filters
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )
        }
      />

      {/* Categories Bottom Sheet */}
      <Modal
        visible={categoriesSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCategoriesSheetVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCategoriesSheetVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Browse Categories</Text>
              <TouchableOpacity
                onPress={() => setCategoriesSheetVisible(false)}
              >
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.sheetOptionRow,
                  selectedCategoryId === null && styles.sheetOptionRowActive,
                ]}
                onPress={() => {
                  setSelectedCategoryId(null);
                  setCategoriesSheetVisible(false);
                }}
              >
                <View style={styles.sheetOptionLeft}>
                  <View style={styles.sheetOptionIcon}>
                    <Ionicons
                      name="apps-outline"
                      size={18}
                      color={COLORS.accentPurple}
                    />
                  </View>
                  <Text style={styles.sheetOptionTitle}>All Listings</Text>
                </View>
                {selectedCategoryId === null && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.accentPurple}
                  />
                )}
              </TouchableOpacity>

              {categories.map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.sheetOptionRow,
                      isSelected && styles.sheetOptionRowActive,
                    ]}
                    onPress={() => {
                      setSelectedCategoryId(cat.id);
                      setCategoriesSheetVisible(false);
                    }}
                  >
                    <View style={styles.sheetOptionLeft}>
                      <View style={styles.sheetOptionIcon}>
                        <Ionicons
                          name={getCategoryIcon(cat.slug)}
                          size={18}
                          color={COLORS.accentPurple}
                        />
                      </View>
                      <Text style={styles.sheetOptionTitle}>{cat.name}</Text>
                    </View>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={COLORS.accentPurple}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Verified CDO Shops Bottom Sheet (Moved out of the main feed) */}
      <Modal
        visible={shopsSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setShopsSheetVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShopsSheetVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Verified CDO Shops</Text>
              <TouchableOpacity onPress={() => setShopsSheetVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              Tap a local partner shop to browse only their inventory.
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.shopRowCard,
                  selectedSellerId === null && styles.shopRowCardActive,
                ]}
                onPress={() => {
                  setSelectedSellerId(null);
                  setShopsSheetVisible(false);
                }}
              >
                <View style={styles.shopRowBody}>
                  <Text style={styles.shopRowName}>All CDO Partner Shops</Text>
                  <Text style={styles.shopRowAddress}>
                    Show parts & accessories from every verified shop
                  </Text>
                </View>
                {selectedSellerId === null && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.accentPurple}
                  />
                )}
              </TouchableOpacity>

              {sellers.map((seller) => {
                const isSelected = selectedSellerId === seller.id;
                return (
                  <TouchableOpacity
                    key={seller.id}
                    style={[
                      styles.shopRowCard,
                      isSelected && styles.shopRowCardActive,
                    ]}
                    onPress={() => {
                      setSelectedSellerId(isSelected ? null : seller.id);
                      setShopsSheetVisible(false);
                    }}
                  >
                    <View style={styles.shopRowBody}>
                      <View style={styles.shopBadgeRow}>
                        {seller.is_verified && (
                          <View style={styles.shopVerifiedBadge}>
                            <Ionicons
                              name="shield-checkmark"
                              size={11}
                              color={COLORS.success}
                            />
                            <Text style={styles.shopVerifiedText}>
                              Verified
                            </Text>
                          </View>
                        )}
                        {seller.is_featured && (
                          <View style={styles.shopFeaturedBadge}>
                            <Text style={styles.shopFeaturedText}>
                              Featured
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.shopRowName}>{seller.shop_name}</Text>
                      <Text style={styles.shopRowAddress} numberOfLines={2}>
                        {seller.address}
                      </Text>
                    </View>
                    <Ionicons
                      name={isSelected ? "checkmark-circle" : "chevron-forward"}
                      size={20}
                      color={
                        isSelected ? COLORS.accentPurple : COLORS.textMuted
                      }
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {capabilities.is_official_partner_shop ? (
              <View style={styles.partnerStatusCard}>
                <Ionicons
                  name="shield-checkmark"
                  size={22}
                  color={COLORS.success}
                />
                <View style={styles.partnerStatusBody}>
                  <Text style={styles.partnerStatusTitle}>
                    Official Partner: {sellerProfile?.shop_name}
                  </Text>
                  <Text style={styles.partnerStatusSub}>
                    Unlimited catalog listings and formal checkout enabled.
                  </Text>
                </View>
              </View>
            ) : capabilities.seller_verification_status === "pending" &&
              capabilities.seller_type === "partner_shop" ? (
              <View style={styles.partnerStatusCard}>
                <Ionicons
                  name="time-outline"
                  size={22}
                  color={COLORS.warning}
                />
                <View style={styles.partnerStatusBody}>
                  <Text style={styles.partnerStatusTitle}>
                    Partner Shop Under Review
                  </Text>
                  <Text style={styles.partnerStatusSub}>
                    {sellerProfile?.shop_name || "Your shop"} is currently being
                    verified by the Rider Buddy CDO team.
                  </Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.listShopCtaBtn}
                onPress={handleOpenPartnerForm}
              >
                <Ionicons
                  name="storefront-outline"
                  size={18}
                  color={COLORS.primary}
                />
                <Text style={styles.listShopCtaText}>
                  {capabilities.seller_type === "personal"
                    ? "Upgrade to Official Partner Shop"
                    : "List Your Motor Shop"}
                </Text>
              </TouchableOpacity>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Partner Shop Application Modal */}
      <Modal
        visible={partnerModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPartnerModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>List Your Motor Shop</Text>
              <TouchableOpacity onPress={() => setPartnerModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              Partner with Rider Buddy CDO to showcase parts and accept pickup
              or mechanic-install reservations.
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Shop Name *</Text>
              <TextInput
                value={shopName}
                onChangeText={setShopName}
                placeholder="e.g., Carmen MotoParts Supply"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
              />

              <Text style={styles.fieldLabel}>Shop Address *</Text>
              <TextInput
                value={shopAddress}
                onChangeText={setShopAddress}
                placeholder="Street, Barangay, Cagayan de Oro City"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
              />

              <Text style={styles.fieldLabel}>Contact Number *</Text>
              <TextInput
                value={shopContact}
                onChangeText={setShopContact}
                placeholder="09XXXXXXXXX"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="phone-pad"
                style={styles.modalInput}
              />

              <Text style={styles.fieldLabel}>Business Permit No. *</Text>
              <TextInput
                value={permitNo}
                onChangeText={setPermitNo}
                placeholder="CDO-BP-2026-XXXX"
                placeholderTextColor={COLORS.textMuted}
                style={styles.modalInput}
              />

              <Text style={styles.fieldLabel}>Shop Description</Text>
              <TextInput
                value={shopDescription}
                onChangeText={setShopDescription}
                placeholder="Specialties, brands carried, operating hours..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                style={[styles.modalInput, styles.modalTextArea]}
              />

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>Offers Local Delivery</Text>
                  <Text style={styles.switchSub}>
                    Can dispatch parts around CDO
                  </Text>
                </View>
                <Switch
                  value={hasDelivery}
                  onValueChange={setHasDelivery}
                  trackColor={{
                    false: COLORS.borderLight,
                    true: COLORS.accentPurple,
                  }}
                  thumbColor={COLORS.cardWhite}
                />
              </View>

              <View style={styles.switchRow}>
                <View>
                  <Text style={styles.switchTitle}>Open 24/7</Text>
                  <Text style={styles.switchSub}>
                    Available for late-night emergencies
                  </Text>
                </View>
                <Switch
                  value={is247}
                  onValueChange={setIs247}
                  trackColor={{
                    false: COLORS.borderLight,
                    true: COLORS.accentPurple,
                  }}
                  thumbColor={COLORS.cardWhite}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={submittingPartner}
                style={[
                  styles.modalSubmitBtn,
                  submittingPartner && styles.modalSubmitBtnDisabled,
                ]}
                onPress={handleSubmitPartnerShop}
              >
                {submittingPartner ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="storefront-outline"
                      size={18}
                      color={COLORS.primary}
                    />
                    <Text style={styles.modalSubmitText}>
                      Submit Shop Application
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </SafeAreaView>
  );
}
