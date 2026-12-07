import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ltoApi } from "../../api/lto";
import {
  fetchArchivedMotorcycles,
  fetchMotorcycles,
} from "../../api/motorcycles";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { garageStyles } from "../../styles/garage.styles";
import type { LtoComplianceRecord } from "../../types/lto";
import { Motorcycle } from "../../types/motorcycle";
import { getLtoBadgeInfo, getLtoTonePalette } from "../../utils/ltoStatus";

export default function GarageScreen() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [archivedMotorcycles, setArchivedMotorcycles] = useState<Motorcycle[]>(
    [],
  );
  const [ltoByBike, setLtoByBike] = useState<
    Record<number, LtoComplianceRecord>
  >({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMotorcycles = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [data, archivedData, ltoRecords] = await Promise.all([
        fetchMotorcycles(),
        // Archived motorcycles and LTO list are non-blocking so Garage always loads
        fetchArchivedMotorcycles().catch(() => []),
        ltoApi.listAll().catch(() => []),
      ]);

      const latestLtoMap: Record<number, LtoComplianceRecord> = {};
      for (const rec of ltoRecords) {
        if (!latestLtoMap[rec.user_motorcycle_id]) {
          latestLtoMap[rec.user_motorcycle_id] = rec;
        }
      }

      setMotorcycles(data);
      setArchivedMotorcycles(archivedData);
      setLtoByBike(latestLtoMap);
    } catch {
      Alert.alert(
        "Unable to Load Garage",
        "Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMotorcycles(false);
    }, [loadMotorcycles]),
  );

  const primaryMotorcycle =
    motorcycles.find((motorcycle) => motorcycle.is_main) || motorcycles[0];

  const otherMotorcycles = motorcycles.filter(
    (motorcycle) => motorcycle.id !== primaryMotorcycle?.id,
  );

  const primaryLtoBadge = primaryMotorcycle
    ? getLtoBadgeInfo(ltoByBike[primaryMotorcycle.id])
    : null;
  const primaryLtoColors = primaryLtoBadge
    ? getLtoTonePalette(primaryLtoBadge.tone, "dark")
    : null;

  function getMotorcycleDetails(motorcycle: Motorcycle) {
    const details = [
      motorcycle.year_model,
      motorcycle.engine_capacity ? `${motorcycle.engine_capacity} cc` : null,
    ].filter(Boolean);

    return details.join(" • ");
  }

  function handleRegister() {
    router.push("/motorcycle/register");
  }

  return (
    <SafeAreaView style={garageStyles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={garageStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMotorcycles(true)}
            tintColor={COLORS.accentPurple}
            colors={[COLORS.accentPurple]}
          />
        }
      >
        {/* HEADER */}
        <View style={garageStyles.header}>
          <View style={garageStyles.headerLeft}>
            <Pressable
              accessibilityLabel="Open navigation menu"
              onPress={() => setSidebarVisible(true)}
              style={garageStyles.menuBtn}
            >
              <Ionicons name="menu-outline" size={26} color={COLORS.textDark} />
            </Pressable>

            <View style={garageStyles.headerTextGroup}>
              <Text style={garageStyles.headerEyebrow}>VEHICLE FLEET</Text>
              <Text style={garageStyles.headerTitle}>My Garage</Text>
              <Text style={garageStyles.headerSubtitle}>
                Your registered motorcycles and vehicle specs
              </Text>
            </View>
          </View>

          {!loading && motorcycles.length > 0 && (
            <View style={garageStyles.fleetCountPill}>
              <Text style={garageStyles.fleetCountPillText}>
                {motorcycles.length}{" "}
                {motorcycles.length === 1 ? "BIKE" : "BIKES"}
              </Text>
            </View>
          )}
        </View>

        {/* LOADING */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.accentPurple}
            style={{ marginTop: 48 }}
          />
        ) : (
          <>
            {/* PRIMARY MOTORCYCLE HERO CARD */}
            {primaryMotorcycle ? (
              <Pressable
                style={({ pressed }) => [
                  garageStyles.bikeHeaderCard,
                  pressed && garageStyles.cardPressed,
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/motorcycle/[id]",
                    params: {
                      id: String(primaryMotorcycle.id),
                    },
                  })
                }
              >
                <View style={garageStyles.primaryCardTopRow}>
                  <View style={garageStyles.primaryBadgePill}>
                    <Ionicons name="star" size={11} color={COLORS.primary} />
                    <Text style={garageStyles.primaryBikeLabel}>
                      PRIMARY MOTORCYCLE
                    </Text>
                  </View>

                  <View style={garageStyles.primaryIconCircle}>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={COLORS.textLight}
                    />
                  </View>
                </View>

                <Text style={garageStyles.bikeName}>
                  {primaryMotorcycle.brand?.name} {primaryMotorcycle.model}
                </Text>

                <View style={garageStyles.plateRow}>
                  <Ionicons
                    name="card-outline"
                    size={14}
                    color={COLORS.primary}
                  />
                  <Text style={garageStyles.bikeDetails}>
                    Plate: {primaryMotorcycle.plate_number}
                  </Text>
                </View>

                <View style={garageStyles.bikeMeta}>
                  {primaryLtoBadge && primaryLtoColors ? (
                    <View
                      style={[
                        garageStyles.ltoHeroPill,
                        {
                          backgroundColor: primaryLtoColors.bg,
                          borderColor: primaryLtoColors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={primaryLtoBadge.icon}
                        size={12}
                        color={primaryLtoColors.text}
                      />
                      <Text
                        style={[
                          garageStyles.ltoHeroPillText,
                          { color: primaryLtoColors.text },
                        ]}
                      >
                        {primaryLtoBadge.shortLabel}
                      </Text>
                    </View>
                  ) : null}

                  {getMotorcycleDetails(primaryMotorcycle) ? (
                    <View style={garageStyles.metaChip}>
                      <Ionicons
                        name="construct-outline"
                        size={12}
                        color={COLORS.primary}
                      />
                      <Text style={garageStyles.bikeMetaText}>
                        {getMotorcycleDetails(primaryMotorcycle)}
                      </Text>
                    </View>
                  ) : null}

                  {primaryMotorcycle.current_odometer != null ? (
                    <View style={garageStyles.metaChip}>
                      <Ionicons
                        name="speedometer-outline"
                        size={12}
                        color={COLORS.primary}
                      />
                      <Text style={garageStyles.bikeMetaText}>
                        {primaryMotorcycle.current_odometer.toLocaleString()} km
                      </Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            ) : (
              <View style={garageStyles.emptyCard}>
                <View style={garageStyles.emptyIconCircle}>
                  <Ionicons
                    name="bicycle"
                    size={30}
                    color={COLORS.accentPurple}
                  />
                </View>

                <Text style={garageStyles.emptyTitle}>
                  Your garage is empty
                </Text>

                <Text style={garageStyles.emptyText}>
                  Register your motorcycle to manage your vehicle information
                  and request roadside assistance.
                </Text>
              </View>
            )}

            {/* OTHER MOTORCYCLES */}
            {otherMotorcycles.length > 0 && (
              <>
                <View style={garageStyles.sectionHeader}>
                  <Text style={garageStyles.sectionTitle}>
                    Other Motorcycles
                  </Text>

                  <Text style={garageStyles.bikeCount}>
                    {otherMotorcycles.length}{" "}
                    {otherMotorcycles.length === 1 ? "BIKE" : "BIKES"}
                  </Text>
                </View>

                {otherMotorcycles.map((motorcycle) => {
                  const specs = getMotorcycleDetails(motorcycle);
                  const ltoBadge = getLtoBadgeInfo(ltoByBike[motorcycle.id]);
                  const ltoColors = getLtoTonePalette(ltoBadge.tone, "light");

                  return (
                    <Pressable
                      key={motorcycle.id}
                      style={({ pressed }) => [
                        garageStyles.bikeCard,
                        pressed && garageStyles.cardPressed,
                      ]}
                      onPress={() =>
                        router.push({
                          pathname: "/motorcycle/[id]",
                          params: {
                            id: String(motorcycle.id),
                          },
                        })
                      }
                    >
                      <View style={garageStyles.bikeCardLeft}>
                        <View style={garageStyles.bikeIconBox}>
                          <Ionicons
                            name="bicycle-outline"
                            size={22}
                            color={COLORS.accentPurple}
                          />
                        </View>

                        <View style={garageStyles.bikeCardInfo}>
                          <Text style={garageStyles.bikeCardName}>
                            {motorcycle.brand?.name} {motorcycle.model}
                          </Text>

                          <Text style={garageStyles.bikeCardDetails}>
                            Plate: {motorcycle.plate_number}
                            {specs ? ` • ${specs}` : ""}
                          </Text>

                          <View style={garageStyles.ltoCardPillRow}>
                            <View
                              style={[
                                garageStyles.ltoCardPill,
                                {
                                  backgroundColor: ltoColors.bg,
                                  borderColor: ltoColors.border,
                                },
                              ]}
                            >
                              <Ionicons
                                name={ltoBadge.icon}
                                size={11}
                                color={ltoColors.text}
                              />
                              <Text
                                style={[
                                  garageStyles.ltoCardPillText,
                                  { color: ltoColors.text },
                                ]}
                              >
                                {ltoBadge.shortLabel}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      <View style={garageStyles.bikeCardRight}>
                        {motorcycle.is_main && (
                          <View style={garageStyles.mainBadge}>
                            <Text style={garageStyles.mainBadgeText}>
                              PRIMARY
                            </Text>
                          </View>
                        )}
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={COLORS.textMuted}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </>
            )}

            {/* REGISTER BUTTON */}
            <Pressable
              style={({ pressed }) => [
                garageStyles.registerButton,
                pressed && garageStyles.cardPressed,
              ]}
              onPress={handleRegister}
            >
              <Ionicons name="add-circle" size={20} color={COLORS.darkBg} />
              <Text style={garageStyles.registerButtonText}>
                Register Motorcycle
              </Text>
            </Pressable>

            {/* ARCHIVED MOTORCYCLES */}
            {archivedMotorcycles.length > 0 && (
              <>
                <View style={garageStyles.sectionHeader}>
                  <Text style={garageStyles.sectionTitle}>
                    Archived Motorcycles
                  </Text>

                  <Text style={garageStyles.bikeCount}>
                    {archivedMotorcycles.length}{" "}
                    {archivedMotorcycles.length === 1 ? "BIKE" : "BIKES"}
                  </Text>
                </View>

                {archivedMotorcycles.map((motorcycle) => {
                  const specs = getMotorcycleDetails(motorcycle);
                  return (
                    <Pressable
                      key={motorcycle.id}
                      style={({ pressed }) => [
                        garageStyles.bikeCard,
                        garageStyles.archivedBikeCard,
                        pressed && garageStyles.cardPressed,
                      ]}
                      onPress={() =>
                        router.push({
                          pathname: "/motorcycle/[id]",
                          params: {
                            id: String(motorcycle.id),
                            archived: "true",
                          },
                        })
                      }
                    >
                      <View style={garageStyles.bikeCardLeft}>
                        <View
                          style={[
                            garageStyles.bikeIconBox,
                            garageStyles.archivedIconBox,
                          ]}
                        >
                          <Ionicons
                            name="archive-outline"
                            size={20}
                            color={COLORS.textMuted}
                          />
                        </View>

                        <View style={garageStyles.bikeCardInfo}>
                          <Text style={garageStyles.bikeCardName}>
                            {motorcycle.brand?.name} {motorcycle.model}
                          </Text>

                          <Text style={garageStyles.bikeCardDetails}>
                            Plate: {motorcycle.plate_number}
                            {specs ? ` • ${specs}` : ""}
                          </Text>
                        </View>
                      </View>

                      <View style={garageStyles.bikeCardRight}>
                        <View style={garageStyles.archivedBadge}>
                          <Text style={garageStyles.archivedBadgeText}>
                            ARCHIVED
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={COLORS.textMuted}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </>
            )}
          </>
        )}
      </ScrollView>
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </SafeAreaView>
  );
}
