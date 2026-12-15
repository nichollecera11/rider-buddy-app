import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { openMarketplaceConversation } from "../../api/chat";
import {
  createPartOrder,
  fetchPartById,
  updatePartListingStatus,
} from "../../api/marketplace";
import { fetchMotorcycles } from "../../api/motorcycles";
import { COLORS, SPACING } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { partDetailStyles } from "../../styles/partDetail.styles";
import {
  FulfillmentType,
  MarketplacePart,
  MotorcycleTransmission,
  PapersStatus,
} from "../../types/marketplace";
import { Motorcycle } from "../../types/motorcycle";

const SCREEN_WIDTH = Dimensions.get("window").width;
const HERO_WIDTH = SCREEN_WIDTH - SPACING.md * 2;

const TRANSMISSION_LABELS: Record<MotorcycleTransmission, string> = {
  automatic: "Automatic / CVT",
  manual: "Manual",
  semi_automatic: "Semi-Automatic",
};

const PAPERS_LABELS: Record<PapersStatus, string> = {
  complete_or_cr: "Complete Original OR/CR",
  open_deed: "Open Deed of Sale",
  registered: "Registered (Updated)",
  for_renewal: "For LTO Renewal",
  no_papers: "No Papers / Parts Bike",
};

export default function PartDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; motorcycleId?: string }>();
  const { user } = useAuth();
  const { conversations, refreshInbox } = useChat();

  const [part, setPart] = useState<MarketplacePart | null>(null);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [selectedBikeId, setSelectedBikeId] = useState<number | null>(
    params.motorcycleId ? Number(params.motorcycleId) : null,
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [zoomVisible, setZoomVisible] = useState(false);
  const galleryRef = useRef<FlatList<string>>(null);

  const [quantity, setQuantity] = useState(1);
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>("pickup");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!params.id) return;
      try {
        setLoading(true);
        const [partData, bikesData] = await Promise.all([
          fetchPartById(
            params.id,
            params.motorcycleId ? Number(params.motorcycleId) : null,
          ),
          fetchMotorcycles().catch(() => [] as Motorcycle[]),
        ]);

        if (!mounted) return;
        setPart(partData);
        setActivePhotoIndex(0);
        setMotorcycles(bikesData);

        if (!params.motorcycleId && bikesData.length > 0) {
          const main =
            bikesData.find(
              (b) => b.is_main === true || Number(b.is_main) === 1,
            ) ?? bikesData[0];
          setSelectedBikeId(main.id);
        }
      } catch {
        if (mounted) {
          Alert.alert(
            "Listing Not Found",
            "Unable to load this marketplace listing.",
            [{ text: "Go Back", onPress: () => router.back() }],
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [params.id, params.motorcycleId, router]);

  const galleryUrls = useMemo(() => {
    if (!part) return [] as string[];
    const seen = new Set<string>();
    const list: string[] = [];

    if (Array.isArray(part.images)) {
      part.images.forEach((img) => {
        if (img.url && !seen.has(img.url)) {
          seen.add(img.url);
          list.push(img.url);
        }
      });
    }
    if (part.main_image && !seen.has(part.main_image)) {
      list.unshift(part.main_image);
    }
    return list;
  }, [part]);

  const isMotorcycle = part?.listing_type === "motorcycle";
  const isRiderListing = part?.listing_source === "rider";
  const checkoutSupported = Boolean(part?.checkout_supported) && !isMotorcycle;

  const isOwnListing =
    Boolean(user?.id) &&
    Boolean(part?.seller_info?.user_id) &&
    part?.seller_info?.user_id === user?.id;

  const marketplaceThread = conversations.find(
    (c) =>
      c.type === "marketplace" &&
      c.part_id === part?.id &&
      c.seller_id === (part?.seller_info?.id ?? part?.seller_id),
  );
  const sellerChatUnread = marketplaceThread?.unread_count ?? 0;

  const handleGalleryMomentumEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / HERO_WIDTH);
    if (idx >= 0 && idx < galleryUrls.length) {
      setActivePhotoIndex(idx);
    }
  };

  const handleSelectThumbnail = (idx: number) => {
    setActivePhotoIndex(idx);
    galleryRef.current?.scrollToIndex({ index: idx, animated: true });
  };

  const handleChatWithSeller = async () => {
    if (!part || openingChat) return;
    try {
      setOpeningChat(true);
      const convo = await openMarketplaceConversation({
        part_id: part.id,
        seller_id: part.seller_info?.id ?? part.seller_id,
      });
      void refreshInbox();
      router.push(`/chat/${convo.id}` as any);
    } catch (err: any) {
      Alert.alert(
        "Chat Unavailable",
        err?.response?.data?.message ||
          "Could not start a chat with this seller right now.",
      );
    } finally {
      setOpeningChat(false);
    }
  };

  const handleCallSeller = () => {
    const phone = part?.seller_info?.contact_number?.trim();
    if (!phone) return;
    void Linking.openURL(`tel:${phone.replace(/\s+/g, "")}`);
  };

  const handleToggleSoldStatus = async () => {
    if (!part || togglingStatus) return;
    const nextStatus = part.status === "available" ? "sold" : "available";
    try {
      setTogglingStatus(true);
      const updated = await updatePartListingStatus(part.id, nextStatus);
      setPart(updated);
      Alert.alert(
        nextStatus === "sold" ? "Marked as Sold" : "Listing Relisted",
        nextStatus === "sold"
          ? "Your listing is now hidden from active marketplace browsing."
          : "Your listing is active on the marketplace again.",
      );
    } catch (err: any) {
      Alert.alert(
        "Update Failed",
        err?.response?.data?.message || "Could not update listing status.",
      );
    } finally {
      setTogglingStatus(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!part || !part.in_stock || !checkoutSupported) return;

    try {
      setSubmitting(true);
      const order = await createPartOrder({
        fulfillment_type: fulfillmentType,
        user_motorcycle_id: selectedBikeId,
        notes: notes.trim() || undefined,
        items: [{ part_id: part.id, quantity }],
      });

      Alert.alert(
        "Order Reserved!",
        `Order ${order.order_number} has been sent to ${part.seller_info?.shop_name ?? "the partner shop"}.`,
        [
          {
            text: "Track My Order",
            onPress: () => router.replace("/marketplace/orders" as any),
          },
        ],
      );
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        "Could not complete your reservation. Please check stock and try again.";
      Alert.alert("Reservation Failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const unitPrice = part?.price?.raw ?? 0;
  const formattedPrice = `\u20B1${unitPrice.toLocaleString("en-PH", {
    minimumFractionDigits: unitPrice % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
  const totalAmount = unitPrice * quantity;
  const formattedTotal = `\u20B1${totalAmount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const specs = part?.motorcycle_specs;
  const verifiedBike = specs?.verified_garage_bike;

  return (
    <SafeAreaView style={partDetailStyles.container} edges={["top"]}>
      {/* Header */}
      <View style={partDetailStyles.header}>
        <TouchableOpacity
          style={partDetailStyles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={partDetailStyles.headerTitle}>
          {isMotorcycle ? "Motorcycle Details" : "Part Details"}
        </Text>
        <View style={partDetailStyles.headerSpacer} />
      </View>

      {loading || !part ? (
        <View style={partDetailStyles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={partDetailStyles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Swipeable Photo Gallery */}
            {galleryUrls.length > 0 ? (
              <>
                <View style={partDetailStyles.heroGalleryWrap}>
                  <FlatList
                    ref={galleryRef}
                    data={galleryUrls}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(uri, idx) => `${idx}-${uri}`}
                    onMomentumScrollEnd={handleGalleryMomentumEnd}
                    getItemLayout={(_, index) => ({
                      length: HERO_WIDTH,
                      offset: HERO_WIDTH * index,
                      index,
                    })}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        activeOpacity={0.95}
                        onPress={() => setZoomVisible(true)}
                        style={[
                          partDetailStyles.heroSlide,
                          { width: HERO_WIDTH },
                        ]}
                      >
                        <Image
                          source={{ uri: item }}
                          style={partDetailStyles.heroImage}
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    )}
                  />
                  {galleryUrls.length > 1 && (
                    <View style={partDetailStyles.heroCounterPill}>
                      <Ionicons
                        name="images-outline"
                        size={12}
                        color={COLORS.textLight}
                      />
                      <Text style={partDetailStyles.heroCounterText}>
                        {activePhotoIndex + 1} / {galleryUrls.length}
                      </Text>
                    </View>
                  )}
                </View>

                {galleryUrls.length > 1 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={partDetailStyles.thumbStripContent}
                  >
                    {galleryUrls.map((uri, idx) => (
                      <TouchableOpacity
                        key={`thumb-${idx}`}
                        activeOpacity={0.85}
                        onPress={() => handleSelectThumbnail(idx)}
                        style={[
                          partDetailStyles.thumbItem,
                          activePhotoIndex === idx &&
                            partDetailStyles.thumbItemActive,
                        ]}
                      >
                        <Image
                          source={{ uri }}
                          style={partDetailStyles.thumbImg}
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </>
            ) : (
              <View style={partDetailStyles.heroVisual}>
                <View style={partDetailStyles.heroPlaceholderInner}>
                  <Ionicons
                    name={
                      isMotorcycle ? "bicycle-outline" : "construct-outline"
                    }
                    size={48}
                    color={COLORS.primary}
                  />
                  <Text style={partDetailStyles.heroPlaceholderText}>
                    {part.brand ?? "Listing"} {"\u2022"}{" "}
                    {part.category ?? (isMotorcycle ? "Motorcycle" : "Part")}
                  </Text>
                </View>
              </View>
            )}

            {/* Primary Details */}
            <View style={partDetailStyles.card}>
              <View style={partDetailStyles.badgeRow}>
                {isMotorcycle ? (
                  <View style={partDetailStyles.goldPill}>
                    <Ionicons
                      name="bicycle-outline"
                      size={13}
                      color={COLORS.darkBg}
                    />
                    <Text style={partDetailStyles.goldPillText}>
                      MOTORCYCLE
                    </Text>
                  </View>
                ) : (
                  <View style={partDetailStyles.purplePill}>
                    <Text style={partDetailStyles.purplePillText}>
                      {part.type}
                    </Text>
                  </View>
                )}
                <View style={partDetailStyles.purplePill}>
                  <Text style={partDetailStyles.purplePillText}>
                    {part.condition}
                  </Text>
                </View>
                {part.is_negotiable && (
                  <View style={partDetailStyles.goldPill}>
                    <Text style={partDetailStyles.goldPillText}>
                      NEGOTIABLE
                    </Text>
                  </View>
                )}
                {part.is_open_for_swap && (
                  <View style={partDetailStyles.goldPill}>
                    <Ionicons
                      name="swap-horizontal"
                      size={12}
                      color={COLORS.darkBg}
                    />
                    <Text style={partDetailStyles.goldPillText}>SWAP OK</Text>
                  </View>
                )}
                {!isMotorcycle && part.fits_garage_bike === true && (
                  <View style={partDetailStyles.greenPill}>
                    <Ionicons
                      name="checkmark-circle"
                      size={13}
                      color={COLORS.success}
                    />
                    <Text style={partDetailStyles.greenPillText}>
                      FITS YOUR BIKE
                    </Text>
                  </View>
                )}
              </View>

              <Text style={partDetailStyles.partTitle}>{part.part_name}</Text>
              <Text style={partDetailStyles.skuText}>
                {[part.brand, part.category, part.location]
                  .filter(Boolean)
                  .join(" \u2022 ")}
              </Text>

              <View style={partDetailStyles.priceStockRow}>
                <Text style={partDetailStyles.priceText}>{formattedPrice}</Text>
                <View
                  style={[
                    partDetailStyles.stockPill,
                    !part.in_stock && partDetailStyles.stockPillOut,
                  ]}
                >
                  <Text
                    style={[
                      partDetailStyles.stockText,
                      !part.in_stock && partDetailStyles.stockTextOut,
                    ]}
                  >
                    {part.in_stock
                      ? isMotorcycle || isRiderListing
                        ? "Available"
                        : `${part.stock} available`
                      : "Sold"}
                  </Text>
                </View>
              </View>

              {part.description ? (
                <Text style={partDetailStyles.descriptionText}>
                  {part.description}
                </Text>
              ) : null}

              {part.is_open_for_swap && part.swap_preferences ? (
                <View style={partDetailStyles.swapBox}>
                  <View style={partDetailStyles.swapTitleRow}>
                    <Ionicons
                      name="swap-horizontal-outline"
                      size={15}
                      color={COLORS.darkBg}
                    />
                    <Text style={partDetailStyles.swapTitle}>
                      Open for Swap
                    </Text>
                  </View>
                  <Text style={partDetailStyles.swapText}>
                    {part.swap_preferences}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Motorcycle Specs OR Part Compatibility */}
            {isMotorcycle && specs ? (
              <View style={partDetailStyles.card}>
                <Text style={partDetailStyles.cardTitle}>
                  Motorcycle Specifications
                </Text>

                <View style={partDetailStyles.motoSpecsGrid}>
                  <View style={partDetailStyles.motoSpecTile}>
                    <Text style={partDetailStyles.motoSpecLabel}>
                      Year Model
                    </Text>
                    <Text style={partDetailStyles.motoSpecValue}>
                      {specs.year_model ?? "Not specified"}
                    </Text>
                  </View>

                  <View style={partDetailStyles.motoSpecTile}>
                    <Text style={partDetailStyles.motoSpecLabel}>Odometer</Text>
                    <Text style={partDetailStyles.motoSpecValue}>
                      {specs.odometer_km != null
                        ? `${specs.odometer_km.toLocaleString("en-PH")} km`
                        : "Not specified"}
                    </Text>
                  </View>

                  <View style={partDetailStyles.motoSpecTile}>
                    <Text style={partDetailStyles.motoSpecLabel}>
                      Engine CC
                    </Text>
                    <Text style={partDetailStyles.motoSpecValue}>
                      {specs.engine_cc
                        ? `${specs.engine_cc} cc`
                        : "Not specified"}
                    </Text>
                  </View>

                  <View style={partDetailStyles.motoSpecTile}>
                    <Text style={partDetailStyles.motoSpecLabel}>
                      Transmission
                    </Text>
                    <Text style={partDetailStyles.motoSpecValue}>
                      {specs.transmission
                        ? TRANSMISSION_LABELS[specs.transmission]
                        : "Not specified"}
                    </Text>
                  </View>

                  <View
                    style={[partDetailStyles.motoSpecTile, { width: "100%" }]}
                  >
                    <Text style={partDetailStyles.motoSpecLabel}>
                      LTO Papers & Registration
                    </Text>
                    <Text style={partDetailStyles.motoSpecValue}>
                      {specs.papers_status
                        ? PAPERS_LABELS[specs.papers_status]
                        : "Ask seller via chat"}
                    </Text>
                  </View>
                </View>

                {verifiedBike && (
                  <View style={partDetailStyles.verifiedGarageBox}>
                    <Ionicons
                      name="shield-checkmark"
                      size={22}
                      color={COLORS.success}
                    />
                    <View style={partDetailStyles.verifiedGarageBody}>
                      <Text style={partDetailStyles.verifiedGarageTitle}>
                        {verifiedBike.has_verified_lto
                          ? "Rider Buddy Verified Garage Bike (OR/CR Checked)"
                          : "Linked to Seller's Rider Buddy Garage"}
                      </Text>
                      <Text style={partDetailStyles.verifiedGarageSub}>
                        {[
                          verifiedBike.has_verified_lto &&
                          verifiedBike.lto_expiry
                            ? `LTO Valid until ${verifiedBike.lto_expiry}`
                            : null,
                          `${verifiedBike.service_logs_count} verified mechanic log(s)`,
                          verifiedBike.personal_logs_count > 0
                            ? `${verifiedBike.personal_logs_count} personal maintenance log(s)`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" \u2022 ")}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View style={partDetailStyles.card}>
                <Text style={partDetailStyles.cardTitle}>
                  Motorcycle Compatibility
                </Text>
                <Text style={partDetailStyles.compatSummary}>
                  {part.is_universal
                    ? "Universal Fit \u2014 Compatible across standard motorcycles & scooters."
                    : part.oem_compatibility ||
                      "Check model fitment rules below."}
                </Text>

                {part.compatibilities && part.compatibilities.length > 0 && (
                  <View style={partDetailStyles.ruleChipRow}>
                    {part.compatibilities.map((rule) => (
                      <View key={rule.id} style={partDetailStyles.ruleChip}>
                        <Text style={partDetailStyles.ruleChipText}>
                          {[
                            rule.brand_name,
                            rule.model_keyword,
                            rule.engine_capacity_min && rule.engine_capacity_max
                              ? `${rule.engine_capacity_min}-${rule.engine_capacity_max}cc`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* Seller Card */}
            {part.seller_info && (
              <View style={partDetailStyles.card}>
                <Text style={partDetailStyles.cardTitle}>
                  {isRiderListing ? "Rider Seller" : "Fulfilling Partner Shop"}
                </Text>
                <View style={partDetailStyles.shopRow}>
                  <View style={partDetailStyles.shopIconBox}>
                    <Ionicons
                      name={
                        isRiderListing ? "person-outline" : "storefront-outline"
                      }
                      size={22}
                      color={COLORS.accentPurple}
                    />
                  </View>
                  <View style={partDetailStyles.shopInfo}>
                    <View style={partDetailStyles.shopNameRow}>
                      <Text style={partDetailStyles.shopName} numberOfLines={1}>
                        {part.seller_info.shop_name}
                      </Text>
                      {(part.seller_info.is_verified ||
                        part.seller_info.is_verified_rider) && (
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={COLORS.success}
                        />
                      )}
                    </View>
                    <Text style={partDetailStyles.shopAddress}>
                      {part.seller_info.location || "Cagayan de Oro City"}
                    </Text>
                  </View>

                  {!isOwnListing && checkoutSupported ? (
                    <TouchableOpacity
                      style={[
                        partDetailStyles.chatSellerBtn,
                        openingChat && partDetailStyles.chatSellerBtnDisabled,
                      ]}
                      onPress={handleChatWithSeller}
                      disabled={openingChat}
                      activeOpacity={0.85}
                    >
                      {openingChat ? (
                        <ActivityIndicator
                          size="small"
                          color={COLORS.primary}
                        />
                      ) : (
                        <>
                          <Ionicons
                            name="chatbubble-ellipses-outline"
                            size={15}
                            color={COLORS.primary}
                          />
                          <Text style={partDetailStyles.chatSellerBtnText}>
                            Chat
                          </Text>
                          {sellerChatUnread > 0 ? (
                            <View style={partDetailStyles.chatSellerBadge}>
                              <Text
                                style={partDetailStyles.chatSellerBadgeText}
                              >
                                {sellerChatUnread > 99
                                  ? "99+"
                                  : sellerChatUnread}
                              </Text>
                            </View>
                          ) : null}
                        </>
                      )}
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            )}

            {/* Meetup Safety Notice OR Partner Shop Checkout Form */}
            {!checkoutSupported ? (
              <View style={partDetailStyles.safetyNoteBox}>
                <Ionicons
                  name="shield-outline"
                  size={20}
                  color={COLORS.accentPurple}
                />
                <Text style={partDetailStyles.safetyNoteText}>
                  {isMotorcycle
                    ? "Motorcycles are purchased via direct chat and in-person inspection. Always verify original OR/CR, engine & chassis numbers, and test-ride in a public place before paying."
                    : "Rider Buy & Sell transactions are arranged directly via chat and meetup. Inspect the item in person before paying or swapping."}
                </Text>
              </View>
            ) : !isOwnListing ? (
              <View style={partDetailStyles.card}>
                <Text style={partDetailStyles.cardTitle}>
                  How Would You Like This Part?
                </Text>

                <View style={partDetailStyles.fulfillmentRow}>
                  <TouchableOpacity
                    style={[
                      partDetailStyles.fulfillmentOption,
                      fulfillmentType === "pickup" &&
                        partDetailStyles.fulfillmentOptionActive,
                    ]}
                    onPress={() => setFulfillmentType("pickup")}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="storefront-outline"
                      size={20}
                      color={COLORS.accentPurple}
                    />
                    <Text style={partDetailStyles.fulfillmentTitle}>
                      Shop Pickup
                    </Text>
                    <Text style={partDetailStyles.fulfillmentSub}>
                      Reserve stock & pay directly at the CDO partner counter.
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      partDetailStyles.fulfillmentOption,
                      fulfillmentType === "mechanic_install" &&
                        partDetailStyles.fulfillmentOptionActive,
                    ]}
                    onPress={() => setFulfillmentType("mechanic_install")}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="build-outline"
                      size={20}
                      color={COLORS.accentPurple}
                    />
                    <Text style={partDetailStyles.fulfillmentTitle}>
                      Mechanic Install
                    </Text>
                    <Text style={partDetailStyles.fulfillmentSub}>
                      Bundle this part for your Rider Buddy mechanic
                      installation.
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={partDetailStyles.qtyRow}>
                  <Text style={partDetailStyles.qtyLabel}>Quantity</Text>
                  <View style={partDetailStyles.stepperBox}>
                    <TouchableOpacity
                      style={partDetailStyles.stepperBtn}
                      onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Ionicons
                        name="remove"
                        size={18}
                        color={COLORS.accentPurple}
                      />
                    </TouchableOpacity>

                    <Text style={partDetailStyles.stepperValue}>
                      {quantity}
                    </Text>

                    <TouchableOpacity
                      style={partDetailStyles.stepperBtn}
                      onPress={() =>
                        setQuantity((q) =>
                          Math.min(Math.max(1, part.stock), q + 1),
                        )
                      }
                    >
                      <Ionicons
                        name="add"
                        size={18}
                        color={COLORS.accentPurple}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {motorcycles.length > 0 && (
                  <View style={partDetailStyles.bikeSelectWrap}>
                    <Text style={partDetailStyles.fieldLabel}>
                      For Garage Motorcycle
                    </Text>
                    <View style={partDetailStyles.bikePillRow}>
                      {motorcycles.map((bike) => {
                        const active = selectedBikeId === bike.id;
                        return (
                          <TouchableOpacity
                            key={bike.id}
                            style={[
                              partDetailStyles.bikePill,
                              active && partDetailStyles.bikePillActive,
                            ]}
                            onPress={() =>
                              setSelectedBikeId(active ? null : bike.id)
                            }
                          >
                            <Text
                              style={[
                                partDetailStyles.bikePillText,
                                active && partDetailStyles.bikePillTextActive,
                              ]}
                            >
                              {bike.brand?.name} {bike.model}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}

                <TextInput
                  style={partDetailStyles.notesInput}
                  placeholder="Optional note for shop or mechanic (e.g. pickup time, preferred weight)..."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  value={notes}
                  onChangeText={setNotes}
                />
              </View>
            ) : null}
          </ScrollView>

          {/* Sticky Bottom Action Bar */}
          <View style={partDetailStyles.bottomBar}>
            {isOwnListing ? (
              <View style={partDetailStyles.contactBarRow}>
                <TouchableOpacity
                  style={partDetailStyles.secondaryActionBtn}
                  onPress={() =>
                    router.push({
                      pathname: "/marketplace/sell" as any,
                      params: { editId: String(part.id) },
                    })
                  }
                >
                  <Ionicons
                    name="create-outline"
                    size={17}
                    color={COLORS.accentPurple}
                  />
                  <Text style={partDetailStyles.secondaryActionBtnText}>
                    Edit
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    partDetailStyles.checkoutBtn,
                    togglingStatus && partDetailStyles.checkoutBtnDisabled,
                  ]}
                  disabled={togglingStatus}
                  onPress={handleToggleSoldStatus}
                >
                  {togglingStatus ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <>
                      <Ionicons
                        name={
                          part.status === "available"
                            ? "checkmark-done-outline"
                            : "refresh-outline"
                        }
                        size={18}
                        color={COLORS.primary}
                      />
                      <Text style={partDetailStyles.checkoutBtnText}>
                        {part.status === "available" ? "Mark Sold" : "Relist"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : checkoutSupported ? (
              <>
                <View>
                  <Text style={partDetailStyles.totalLabel}>Total Reserve</Text>
                  <Text style={partDetailStyles.totalValue}>
                    {formattedTotal}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    partDetailStyles.checkoutBtn,
                    (!part.in_stock || submitting) &&
                      partDetailStyles.checkoutBtnDisabled,
                  ]}
                  onPress={handlePlaceOrder}
                  disabled={!part.in_stock || submitting}
                  activeOpacity={0.85}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <>
                      <Ionicons
                        name="bag-check-outline"
                        size={18}
                        color={COLORS.primary}
                      />
                      <Text style={partDetailStyles.checkoutBtnText}>
                        {part.in_stock ? "Confirm Reservation" : "Out of Stock"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <View style={partDetailStyles.contactBarRow}>
                {part.seller_info?.contact_number ? (
                  <TouchableOpacity
                    style={partDetailStyles.secondaryActionBtn}
                    onPress={handleCallSeller}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="call-outline"
                      size={17}
                      color={COLORS.accentPurple}
                    />
                    <Text style={partDetailStyles.secondaryActionBtnText}>
                      Call
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  style={[
                    partDetailStyles.checkoutBtn,
                    openingChat && partDetailStyles.checkoutBtnDisabled,
                  ]}
                  onPress={handleChatWithSeller}
                  disabled={openingChat}
                  activeOpacity={0.85}
                >
                  {openingChat ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <>
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={18}
                        color={COLORS.primary}
                      />
                      <Text style={partDetailStyles.checkoutBtnText}>
                        {isMotorcycle
                          ? "Chat Seller / Meetup"
                          : "Message Seller"}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Fullscreen Zoom Gallery Modal */}
          <Modal
            visible={zoomVisible}
            transparent={false}
            animationType="fade"
            onRequestClose={() => setZoomVisible(false)}
          >
            <SafeAreaView style={partDetailStyles.zoomBackdrop}>
              <View style={partDetailStyles.zoomHeader}>
                <Text style={partDetailStyles.zoomCounter}>
                  {activePhotoIndex + 1} / {galleryUrls.length}
                </Text>
                <TouchableOpacity
                  style={partDetailStyles.zoomCloseBtn}
                  onPress={() => setZoomVisible(false)}
                >
                  <Ionicons name="close" size={22} color={COLORS.textLight} />
                </TouchableOpacity>
              </View>

              <FlatList
                data={galleryUrls}
                horizontal
                pagingEnabled
                initialScrollIndex={activePhotoIndex}
                getItemLayout={(_, index) => ({
                  length: SCREEN_WIDTH,
                  offset: SCREEN_WIDTH * index,
                  index,
                })}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(uri, idx) => `zoom-${idx}-${uri}`}
                onMomentumScrollEnd={(e) => {
                  const idx = Math.round(
                    e.nativeEvent.contentOffset.x / SCREEN_WIDTH,
                  );
                  if (idx >= 0 && idx < galleryUrls.length) {
                    setActivePhotoIndex(idx);
                  }
                }}
                renderItem={({ item }) => (
                  <View
                    style={[
                      partDetailStyles.zoomSlide,
                      { width: SCREEN_WIDTH },
                    ]}
                  >
                    <Image
                      source={{ uri: item }}
                      style={partDetailStyles.zoomImage}
                      resizeMode="contain"
                    />
                  </View>
                )}
              />
            </SafeAreaView>
          </Modal>
        </>
      )}
    </SafeAreaView>
  );
}
