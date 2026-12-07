import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ltoApi } from "../api/lto";
import { fetchMotorcycles } from "../api/motorcycles";
import LtoVaultCard from "../components/LtoVaultCard";
import { COLORS } from "../constants/theme";
import { ltoDocsStyles as styles } from "../styles/ltoDocuments.styles";
import type { LtoComplianceRecord } from "../types/lto";
import type { Motorcycle } from "../types/motorcycle";

export default function LtoDocumentsScreen() {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [recordsByBike, setRecordsByBike] = useState<
    Record<number, LtoComplianceRecord>
  >({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadVault = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [bikes, ltoRecords] = await Promise.all([
        fetchMotorcycles(),
        ltoApi.listAll().catch(() => []),
      ]);

      // Backend returns latest() first, so keep the newest record per motorcycle
      const latestMap: Record<number, LtoComplianceRecord> = {};
      for (const rec of ltoRecords) {
        if (!latestMap[rec.user_motorcycle_id]) {
          latestMap[rec.user_motorcycle_id] = rec;
        }
      }

      setMotorcycles(bikes);
      setRecordsByBike(latestMap);
    } catch {
      Alert.alert(
        "Unable to Load Vault",
        "We couldn't load your LTO documents. Pull down to try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadVault(false);
    }, [loadVault]),
  );

  const summary = useMemo(() => {
    let verified = 0;
    let pending = 0;
    let actionNeeded = 0;

    for (const bike of motorcycles) {
      const rec = recordsByBike[bike.id];
      if (!rec || rec.status === "rejected") {
        actionNeeded += 1;
      } else if (rec.status === "approved") {
        verified += 1;
      } else {
        pending += 1;
      }
    }

    return { verified, pending, actionNeeded };
  }, [motorcycles, recordsByBike]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={18} color={COLORS.accentPurple} />
          <Text style={styles.backBtnText}>Back</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
          <Text style={styles.loadingText}>Loading LTO Document Vault...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadVault(true)}
              tintColor={COLORS.accentPurple}
            />
          }
        >
          <Text style={styles.headerEyebrow}>COMPLIANCE VAULT</Text>
          <Text style={styles.headerTitle}>LTO Documents & OR/CR</Text>
          <Text style={styles.headerSubtitle}>
            Keep a private, verified OR/CR copy and registration renewal tracker
            for every motorcycle in your garage.
          </Text>

          {motorcycles.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="bicycle-outline"
                  size={28}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.emptyTitle}>No Motorcycles Registered</Text>
              <Text style={styles.emptyText}>
                Add a motorcycle to your garage first before uploading its LTO
                OR/CR document.
              </Text>
              <TouchableOpacity
                style={styles.emptyActionBtn}
                onPress={() => router.push("/motorcycle/register")}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={18} color={COLORS.darkBg} />
                <Text style={styles.emptyActionText}>Register Motorcycle</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* SUMMARY STRIP */}
              <View style={styles.summaryCard}>
                <View style={styles.summaryCol}>
                  <Text
                    style={[styles.summaryValue, styles.summaryValueSuccess]}
                  >
                    {summary.verified}
                  </Text>
                  <Text style={styles.summaryLabel}>Verified</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryCol}>
                  <Text style={[styles.summaryValue, styles.summaryValueWarn]}>
                    {summary.pending}
                  </Text>
                  <Text style={styles.summaryLabel}>Pending</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryCol}>
                  <Text style={styles.summaryValue}>
                    {summary.actionNeeded}
                  </Text>
                  <Text style={styles.summaryLabel}>Action Needed</Text>
                </View>
              </View>

              {/* PER-BIKE VAULT CARDS */}
              {motorcycles.map((bike) => (
                <View key={bike.id} style={styles.bikeSection}>
                  <View style={styles.bikeHeaderRow}>
                    <View style={styles.bikeTitleGroup}>
                      <Text style={styles.bikeName} numberOfLines={1}>
                        {bike.brand?.name ? `${bike.brand.name} ` : ""}
                        {bike.model}
                      </Text>
                      <Text style={styles.bikeMeta}>
                        Plate: {bike.plate_number}
                        {bike.is_main ? " • Primary" : ""}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={styles.openBikeBtn}
                      onPress={() =>
                        router.push({
                          pathname: "/motorcycle/[id]",
                          params: { id: String(bike.id) },
                        })
                      }
                      activeOpacity={0.85}
                    >
                      <Text style={styles.openBikeBtnText}>Bike Profile</Text>
                      <Ionicons
                        name="chevron-forward"
                        size={13}
                        color={COLORS.accentPurple}
                      />
                    </TouchableOpacity>
                  </View>

                  <LtoVaultCard
                    motorcycle={bike}
                    isArchived={false}
                    record={recordsByBike[bike.id] ?? null}
                    onSubmitted={(saved) =>
                      setRecordsByBike((prev) => ({
                        ...prev,
                        [bike.id]: saved,
                      }))
                    }
                  />
                </View>
              ))}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
