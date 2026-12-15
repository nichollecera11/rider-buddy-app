import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { openMarketplaceConversation } from "../../api/chat";
import { createPartOrder, fetchPartById } from "../../api/marketplace";
import { fetchMotorcycles } from "../../api/motorcycles";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { partDetailStyles } from "../../styles/partDetail.styles";
import { FulfillmentType, MarketplacePart } from "../../types/marketplace";
import { Motorcycle } from "../../types/motorcycle";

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
          Alert.alert("Part Not Found", "Unable to load this part listing.", [
            { text: "Go Back", onPress: () => router.back() },
          ]);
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

  const handlePlaceOrder = async () => {
    if (!part || !part.in_stock) return;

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
  const totalAmount = unitPrice * quantity;
  const formattedTotal = `₱${totalAmount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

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
        <Text style={partDetailStyles.headerTitle}>Part Details</Text>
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
            {/* Visual Hero */}
            <View style={partDetailStyles.heroVisual}>
              {part.main_image ? (
                <Image
                  source={{ uri: part.main_image }}
                  style={partDetailStyles.heroImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={partDetailStyles.heroPlaceholderInner}>
                  <Ionicons
                    name="construct-outline"
                    size={48}
                    color={COLORS.primary}
                  />
                  <Text style={partDetailStyles.heroPlaceholderText}>
                    {part.brand ?? "Genuine"} • {part.category ?? "Part"}
                  </Text>
                </View>
              )}
            </View>

            {/* Primary Product Details */}
            <View style={partDetailStyles.card}>
              <View style={partDetailStyles.badgeRow}>
                <View style={partDetailStyles.purplePill}>
                  <Text style={partDetailStyles.purplePillText}>
                    {part.type}
                  </Text>
                </View>
                <View style={partDetailStyles.purplePill}>
                  <Text style={partDetailStyles.purplePillText}>
                    {part.condition}
                  </Text>
                </View>
                {part.fits_garage_bike === true && (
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
                {[part.brand, part.category, part.part_number]
                  .filter(Boolean)
                  .join(" • ")}
              </Text>

              <View style={partDetailStyles.priceStockRow}>
                <Text style={partDetailStyles.priceText}>
                  {part.price.formatted}
                </Text>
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
                    {part.in_stock ? `${part.stock} available` : "Out of stock"}
                  </Text>
                </View>
              </View>

              {part.description ? (
                <Text style={partDetailStyles.descriptionText}>
                  {part.description}
                </Text>
              ) : null}
            </View>

            {/* Fitment & Compatibility */}
            <View style={partDetailStyles.card}>
              <Text style={partDetailStyles.cardTitle}>
                Motorcycle Compatibility
              </Text>
              <Text style={partDetailStyles.compatSummary}>
                {part.is_universal
                  ? "Universal Fit — Compatible across standard motorcycles & scooters."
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

            {/* Partner Shop Info */}
            {part.seller_info && (
              <View style={partDetailStyles.card}>
                <Text style={partDetailStyles.cardTitle}>
                  Fulfilling Partner Shop
                </Text>
                <View style={partDetailStyles.shopRow}>
                  <View style={partDetailStyles.shopIconBox}>
                    <Ionicons
                      name="storefront-outline"
                      size={22}
                      color={COLORS.accentPurple}
                    />
                  </View>
                  <View style={partDetailStyles.shopInfo}>
                    <Text style={partDetailStyles.shopName}>
                      {part.seller_info.shop_name}
                    </Text>
                    <Text style={partDetailStyles.shopAddress}>
                      {part.seller_info.location}
                    </Text>
                  </View>
                  {!isOwnListing && part.seller_info ? (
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
                  {part.seller_info.is_verified && (
                    <Ionicons
                      name="shield-checkmark"
                      size={22}
                      color={COLORS.success}
                    />
                  )}
                </View>
              </View>
            )}

            {/* Fulfillment & Order Options */}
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
                    Bundle this part for your Rider Buddy mechanic installation.
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Quantity Stepper */}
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

                  <Text style={partDetailStyles.stepperValue}>{quantity}</Text>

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

              {/* Attach Garage Motorcycle */}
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
          </ScrollView>

          {/* Sticky Checkout Footer */}
          <View style={partDetailStyles.bottomBar}>
            <View>
              <Text style={partDetailStyles.totalLabel}>Total Reserve</Text>
              <Text style={partDetailStyles.totalValue}>{formattedTotal}</Text>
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
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
