import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
import { cancelPartOrder, fetchPartOrders } from "../../api/marketplace";
import { COLORS } from "../../constants/theme";
import { partOrdersStyles } from "../../styles/partOrders.styles";
import { PartOrder, PartOrderStatus } from "../../types/marketplace";

const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function PartOrdersScreen() {
  const router = useRouter();

  const [selectedStatus, setSelectedStatus] = useState("all");
  const [orders, setOrders] = useState<PartOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadOrders = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        const data = await fetchPartOrders(selectedStatus);
        setOrders(data);
      } catch {
        Alert.alert("Unable to Load Orders", "Please check your connection.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [selectedStatus],
  );

  useFocusEffect(
    useCallback(() => {
      loadOrders(false);
    }, [loadOrders]),
  );

  const handleCancelOrder = (order: PartOrder) => {
    Alert.alert(
      "Cancel Part Order?",
      `Cancel ${order.order_number} and release reserved stock back to ${order.seller?.shop_name ?? "the shop"}?`,
      [
        { text: "Keep Order", style: "cancel" },
        {
          text: "Cancel Order",
          style: "destructive",
          onPress: async () => {
            try {
              setCancellingId(order.id);
              await cancelPartOrder(order.id);
              await loadOrders(true);
            } catch (error: any) {
              const msg =
                error?.response?.data?.message ||
                "Unable to cancel this order.";
              Alert.alert("Cannot Cancel", msg);
            } finally {
              setCancellingId(null);
            }
          },
        },
      ],
    );
  };

  const getStatusStyle = (status: PartOrderStatus) => {
    if (status === "completed" || status === "ready") {
      return {
        pill: partOrdersStyles.statusBadgeSuccess,
        text: partOrdersStyles.statusTextSuccess,
      };
    }
    if (status === "pending") {
      return {
        pill: partOrdersStyles.statusBadgeWarning,
        text: partOrdersStyles.statusTextWarning,
      };
    }
    if (status === "cancelled") {
      return {
        pill: partOrdersStyles.statusBadgeDanger,
        text: partOrdersStyles.statusTextDanger,
      };
    }
    return { pill: null, text: null };
  };

  return (
    <SafeAreaView style={partOrdersStyles.container} edges={["top"]}>
      {/* Header */}
      <View style={partOrdersStyles.header}>
        <TouchableOpacity
          style={partOrdersStyles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={partOrdersStyles.headerTitle}>My Part Orders</Text>
        <View style={partOrdersStyles.headerSpacer} />
      </View>

      {/* Status Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={partOrdersStyles.filterScroll}
        contentContainerStyle={partOrdersStyles.filterScrollContent}
      >
        {STATUS_FILTERS.map((filter) => {
          const active = selectedStatus === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              style={[
                partOrdersStyles.filterPill,
                active && partOrdersStyles.filterPillActive,
              ]}
              onPress={() => setSelectedStatus(filter.key)}
            >
              <Text
                style={[
                  partOrdersStyles.filterPillText,
                  active && partOrdersStyles.filterPillTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={partOrdersStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadOrders(true)}
            tintColor={COLORS.accentPurple}
            colors={[COLORS.accentPurple]}
          />
        }
      >
        {loading ? (
          <View style={partOrdersStyles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.accentPurple} />
          </View>
        ) : orders.length === 0 ? (
          <View style={partOrdersStyles.emptyCard}>
            <Ionicons
              name="bag-outline"
              size={34}
              color={COLORS.accentPurple}
            />
            <Text style={partOrdersStyles.emptyTitle}>No part orders yet</Text>
            <Text style={partOrdersStyles.emptySubtitle}>
              Reserve OEM parts, tires, or gear from verified CDO partner shops
              for pickup or mechanic installation.
            </Text>
            <TouchableOpacity
              style={partOrdersStyles.browseBtn}
              onPress={() => router.replace("/(tabs)/shop" as any)}
            >
              <Text style={partOrdersStyles.browseBtnText}>
                Browse Parts & Gear
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order) => {
            const badge = getStatusStyle(order.status);
            return (
              <View key={order.id} style={partOrdersStyles.orderCard}>
                <View style={partOrdersStyles.orderTopRow}>
                  <Text style={partOrdersStyles.orderNumber}>
                    {order.order_number}
                  </Text>
                  <View style={[partOrdersStyles.statusBadge, badge.pill]}>
                    <Text
                      style={[partOrdersStyles.statusBadgeText, badge.text]}
                    >
                      {order.status}
                    </Text>
                  </View>
                </View>

                <Text style={partOrdersStyles.shopName}>
                  {order.seller?.shop_name ?? "Partner Shop"}
                </Text>

                <View style={partOrdersStyles.metaRow}>
                  <Ionicons
                    name={
                      order.fulfillment_type === "mechanic_install"
                        ? "build-outline"
                        : "storefront-outline"
                    }
                    size={13}
                    color={COLORS.accentPurple}
                  />
                  <Text style={partOrdersStyles.metaText}>
                    {order.fulfillment_type === "mechanic_install"
                      ? "Mechanic Installation"
                      : "Shop Counter Pickup"}
                    {order.created_at_human
                      ? ` • ${order.created_at_human}`
                      : ""}
                  </Text>
                </View>

                {order.motorcycle && (
                  <View style={partOrdersStyles.metaRow}>
                    <Ionicons
                      name="bicycle-outline"
                      size={13}
                      color={COLORS.accentPurple}
                    />
                    <Text style={partOrdersStyles.metaText}>
                      {order.motorcycle.brand} {order.motorcycle.model}
                      {order.motorcycle.plate_number
                        ? ` (${order.motorcycle.plate_number})`
                        : ""}
                    </Text>
                  </View>
                )}

                <View style={partOrdersStyles.itemsBox}>
                  {order.items.map((item) => (
                    <View key={item.id} style={partOrdersStyles.itemLine}>
                      <Text style={partOrdersStyles.itemName} numberOfLines={1}>
                        {item.quantity}× {item.part_name}
                      </Text>
                      <Text style={partOrdersStyles.itemPrice}>
                        ₱
                        {item.line_total.toLocaleString("en-PH", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={partOrdersStyles.orderFooter}>
                  <View>
                    <Text style={partOrdersStyles.totalLabel}>
                      Total Amount
                    </Text>
                    <Text style={partOrdersStyles.totalValue}>
                      {order.formatted_total}
                    </Text>
                  </View>

                  {order.can_cancel && (
                    <TouchableOpacity
                      style={partOrdersStyles.cancelBtn}
                      onPress={() => handleCancelOrder(order)}
                      disabled={cancellingId === order.id}
                    >
                      <Text style={partOrdersStyles.cancelBtnText}>
                        {cancellingId === order.id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
