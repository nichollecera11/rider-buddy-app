import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ltoApi } from "../../api/lto";
import { fetchMotorcycleMaintenanceLogs } from "../../api/maintenance";
import {
  fetchArchivedMotorcycleById,
  fetchMotorcycleById,
} from "../../api/motorcycles";
import { personalMaintenanceApi } from "../../api/personalMaintenance";
import LtoVaultCard from "../../components/LtoVaultCard";
import PersonalMaintenanceModal from "../../components/PersonalMaintenanceModal";
import { COLORS } from "../../constants/theme";
import { motorcycleDetailsStyles as styles } from "../../styles/motorcycle-details.styles";
import { diyStyles } from "../../styles/personalMaintenanceModal.styles";
import type { LtoComplianceRecord } from "../../types/lto";
import { MaintenanceLog } from "../../types/maintenance";
import { Motorcycle } from "../../types/motorcycle";
import type { PersonalMaintenanceEntry } from "../../types/personalMaintenance";

type HistoryFilter = "all" | "mechanic" | "personal";

type TimelineItem =
  | { kind: "mechanic"; sortDate: string; log: MaintenanceLog }
  | { kind: "personal"; sortDate: string; entry: PersonalMaintenanceEntry };

export default function MotorcycleDetailsScreen() {
  const { id, archived } = useLocalSearchParams<{
    id: string;
    archived?: string;
  }>();

  const isArchived = archived === "true";

  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [personalEntries, setPersonalEntries] = useState<
    PersonalMaintenanceEntry[]
  >([]);
  const [ltoRecord, setLtoRecord] = useState<LtoComplianceRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [diyModalVisible, setDiyModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] =
    useState<PersonalMaintenanceEntry | null>(null);

  const loadDetails = useCallback(async () => {
    try {
      setLoading(true);

      const motorcycleId = Number(id);

      if (!Number.isInteger(motorcycleId) || motorcycleId <= 0) {
        throw new Error("Invalid motorcycle ID.");
      }

      const bikeRequest = isArchived
        ? fetchArchivedMotorcycleById(motorcycleId)
        : fetchMotorcycleById(motorcycleId);

      const [bike, history, diyHistory, ltoList] = await Promise.all([
        bikeRequest,
        fetchMotorcycleMaintenanceLogs(motorcycleId),
        personalMaintenanceApi.listForMotorcycle(motorcycleId),
        ltoApi.listForMotorcycle(motorcycleId).catch(() => []),
      ]);

      setMotorcycle(bike);
      setLogs(history);
      setPersonalEntries(diyHistory);
      setLtoRecord(ltoList[0] ?? null);
    } catch {
      Alert.alert(
        "Unable to Load Motorcycle",
        "We couldn't retrieve the motorcycle information. Please try again.",
        [{ text: "Go Back", onPress: () => router.back() }],
      );
    } finally {
      setLoading(false);
    }
  }, [id, isArchived]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatCost(cost: number | string) {
    return Number(cost).toLocaleString("en-PH", {
      style: "currency",
      currency: "PHP",
    });
  }

  function formatEnumLabel(value?: string | null) {
    if (!value) return null;
    return value
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  const handleOpenAddDiy = () => {
    setEditingEntry(null);
    setDiyModalVisible(true);
  };

  const handleOpenEditDiy = (entry: PersonalMaintenanceEntry) => {
    setEditingEntry(entry);
    setDiyModalVisible(true);
  };

  const handleDiySaved = (
    savedEntry: PersonalMaintenanceEntry,
    isEdit: boolean,
  ) => {
    setPersonalEntries((prev) =>
      isEdit
        ? prev.map((item) => (item.id === savedEntry.id ? savedEntry : item))
        : [savedEntry, ...prev],
    );
  };

  const handleDeleteDiy = (entry: PersonalMaintenanceEntry) => {
    Alert.alert(
      "Delete DIY Entry",
      `Remove "${entry.service_type}" from your personal logbook?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await personalMaintenanceApi.remove(entry.id);
              setPersonalEntries((prev) =>
                prev.filter((item) => item.id !== entry.id),
              );
            } catch {
              Alert.alert(
                "Delete Failed",
                "Couldn't delete that maintenance entry. Please try again.",
              );
            }
          },
        },
      ],
    );
  };

  const timelineItems = useMemo<TimelineItem[]>(() => {
    const mechanicItems: TimelineItem[] =
      historyFilter === "personal"
        ? []
        : logs.map((log) => ({
            kind: "mechanic",
            sortDate: log.service_date || "",
            log,
          }));

    const personalItems: TimelineItem[] =
      historyFilter === "mechanic"
        ? []
        : personalEntries.map((entry) => ({
            kind: "personal",
            sortDate: entry.service_date || "",
            entry,
          }));

    return [...mechanicItems, ...personalItems].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate),
    );
  }, [historyFilter, logs, personalEntries]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accentPurple} />
        <Text style={styles.loadingText}>Loading motorcycle details...</Text>
      </SafeAreaView>
    );
  }

  if (!motorcycle) return null;

  const specs: [string, string | null][] = [
    [
      "Year Model",
      motorcycle.year_model ? String(motorcycle.year_model) : null,
    ],
    [
      "Engine Capacity",
      motorcycle.engine_capacity ? `${motorcycle.engine_capacity} cc` : null,
    ],
    ["Transmission", formatEnumLabel(motorcycle.transmission)],
    ["Fuel Type", formatEnumLabel(motorcycle.fuel_type)],
    ["Color", motorcycle.color || null],
    [
      "Current Odometer",
      motorcycle.current_odometer != null
        ? `${motorcycle.current_odometer.toLocaleString()} km`
        : null,
    ],
    ["Engine Number", motorcycle.engine_number || null],
    ["Chassis Number", motorcycle.chassis_number || null],
  ];

  const totalCount = logs.length + personalEntries.length;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* TOP BAR */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backPill}>
          <Ionicons name="chevron-back" size={20} color={COLORS.accentPurple} />
          <Text style={styles.backText}>Back to Garage</Text>
        </Pressable>

        {isArchived && (
          <View style={styles.archivedPill}>
            <Text style={styles.archivedPillText}>ARCHIVED</Text>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO MOTORCYCLE CARD */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroEyebrowPill}>
              <Ionicons name="bicycle" size={13} color={COLORS.primary} />
              <Text style={styles.heroEyebrowText}>MOTORCYCLE PROFILE</Text>
            </View>

            {motorcycle.is_main && (
              <View style={styles.primaryTag}>
                <Text style={styles.primaryTagText}>PRIMARY</Text>
              </View>
            )}
          </View>

          <Text style={styles.bikeTitle}>
            {motorcycle.brand?.name} {motorcycle.model}
          </Text>

          <View style={styles.plateBadgeRow}>
            <Ionicons name="card-outline" size={15} color={COLORS.primary} />
            <Text style={styles.plateText}>
              Plate: {motorcycle.plate_number}
            </Text>
          </View>

          <View style={styles.specDivider} />

          {specs.map(([label, value]) =>
            value ? (
              <View key={label} style={styles.specRow}>
                <Text style={styles.specLabel}>{label}</Text>
                <Text style={styles.specValue}>{value}</Text>
              </View>
            ) : null,
          )}
        </View>

        {/* LTO OR/CR COMPLIANCE VAULT */}
        <LtoVaultCard
          motorcycle={motorcycle}
          isArchived={isArchived}
          record={ltoRecord}
          onSubmitted={(saved) => setLtoRecord(saved)}
        />

        {/* SERVICE HISTORY HEADER */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Service History</Text>
            <Text style={styles.sectionSubtitle}>
              Verified mechanic & personal DIY logs
            </Text>
          </View>

          {!isArchived ? (
            <TouchableOpacity
              style={diyStyles.addDiyBtn}
              onPress={handleOpenAddDiy}
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={16} color={COLORS.darkBg} />
              <Text style={diyStyles.addDiyBtnText}>Log DIY</Text>
            </TouchableOpacity>
          ) : totalCount > 0 ? (
            <View style={styles.recordCountPill}>
              <Text style={styles.recordCountText}>
                {totalCount} {totalCount === 1 ? "RECORD" : "RECORDS"}
              </Text>
            </View>
          ) : null}
        </View>

        {/* FILTER CHIPS */}
        <View style={diyStyles.filterRow}>
          {[
            { key: "all", label: `All (${totalCount})` },
            { key: "mechanic", label: `Mechanic (${logs.length})` },
            {
              key: "personal",
              label: `Personal DIY (${personalEntries.length})`,
            },
          ].map((tab) => {
            const active = historyFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  diyStyles.filterChip,
                  active && diyStyles.filterChipActive,
                ]}
                onPress={() => setHistoryFilter(tab.key as HistoryFilter)}
              >
                <Text
                  style={[
                    diyStyles.filterChipText,
                    active && diyStyles.filterChipTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* SERVICE HISTORY LIST */}
        {timelineItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons
                name="build-outline"
                size={26}
                color={COLORS.accentPurple}
              />
            </View>
            <Text style={styles.emptyTitle}>No Service Records Yet</Text>
            <Text style={styles.emptyText}>
              {isArchived
                ? "No maintenance records were logged for this motorcycle."
                : "Log your own oil changes and DIY upkeep with + Log DIY, or book a verified mechanic."}
            </Text>
          </View>
        ) : (
          timelineItems.map((item) => {
            if (item.kind === "mechanic") {
              const { log } = item;
              return (
                <View key={`mech-${log.id}`} style={styles.logCard}>
                  <View style={styles.logTopRow}>
                    <Text style={styles.logServiceType}>
                      {log.service_type}
                    </Text>

                    {log.is_verified_by_mechanic ? (
                      <View style={styles.verifiedBadge}>
                        <Ionicons
                          name="checkmark-circle"
                          size={12}
                          color={COLORS.success}
                        />
                        <Text style={styles.verifiedBadgeText}>VERIFIED</Text>
                      </View>
                    ) : (
                      <View style={styles.unverifiedBadge}>
                        <Ionicons
                          name="time-outline"
                          size={12}
                          color={COLORS.warning}
                        />
                        <Text style={styles.unverifiedBadgeText}>
                          UNVERIFIED
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.logMetaRow}>
                    <View style={styles.logMetaItem}>
                      <Ionicons
                        name="calendar-outline"
                        size={13}
                        color={COLORS.textMuted}
                      />
                      <Text style={styles.logMetaText}>
                        {formatDate(log.service_date)}
                      </Text>
                    </View>

                    <View style={styles.logMetaItem}>
                      <Ionicons
                        name="speedometer-outline"
                        size={13}
                        color={COLORS.textMuted}
                      />
                      <Text style={styles.logMetaText}>
                        {log.odometer_reading.toLocaleString()} km
                      </Text>
                    </View>
                  </View>

                  {log.description ? (
                    <Text style={styles.logDescription}>{log.description}</Text>
                  ) : null}

                  <View style={styles.logFooter}>
                    <Text style={styles.logMechanicText}>
                      {log.mechanic?.user?.name
                        ? `Serviced by ${log.mechanic.user.name}`
                        : "Mechanic Consultation Log"}
                    </Text>

                    <View style={styles.logCostPill}>
                      <Text style={styles.logCostText}>
                        {formatCost(log.cost)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            }

            const { entry } = item;
            return (
              <View key={`diy-${entry.id}`} style={styles.logCard}>
                <View style={styles.logTopRow}>
                  <Text style={styles.logServiceType}>
                    {entry.service_type}
                  </Text>

                  <View style={diyStyles.diyBadge}>
                    <Ionicons
                      name="person-outline"
                      size={11}
                      color={COLORS.accentPurple}
                    />
                    <Text style={diyStyles.diyBadgeText}>PERSONAL DIY</Text>
                  </View>
                </View>

                <View style={styles.logMetaRow}>
                  <View style={styles.logMetaItem}>
                    <Ionicons
                      name="calendar-outline"
                      size={13}
                      color={COLORS.textMuted}
                    />
                    <Text style={styles.logMetaText}>
                      {formatDate(entry.service_date)}
                    </Text>
                  </View>

                  {entry.odometer_reading != null ? (
                    <View style={styles.logMetaItem}>
                      <Ionicons
                        name="speedometer-outline"
                        size={13}
                        color={COLORS.textMuted}
                      />
                      <Text style={styles.logMetaText}>
                        {Number(entry.odometer_reading).toLocaleString()} km
                      </Text>
                    </View>
                  ) : null}
                </View>

                {entry.description ? (
                  <Text style={styles.logDescription}>{entry.description}</Text>
                ) : null}

                <View style={styles.logFooter}>
                  <View style={diyStyles.diyActionsRow}>
                    <TouchableOpacity
                      style={diyStyles.iconActionBtn}
                      onPress={() => handleOpenEditDiy(entry)}
                      accessibilityLabel="Edit DIY entry"
                    >
                      <Ionicons
                        name="pencil"
                        size={14}
                        color={COLORS.accentPurple}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        diyStyles.iconActionBtn,
                        diyStyles.deleteActionBtn,
                      ]}
                      onPress={() => handleDeleteDiy(entry)}
                      accessibilityLabel="Delete DIY entry"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={14}
                        color={COLORS.danger}
                      />
                    </TouchableOpacity>
                  </View>

                  {entry.cost != null && entry.cost !== "" ? (
                    <View style={styles.logCostPill}>
                      <Text style={styles.logCostText}>
                        {formatCost(entry.cost)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.logMechanicText}>Self-logged</Text>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <PersonalMaintenanceModal
        visible={diyModalVisible}
        motorcycleId={motorcycle.id}
        currentOdometer={motorcycle.current_odometer}
        editingEntry={editingEntry}
        onClose={() => setDiyModalVisible(false)}
        onSaved={handleDiySaved}
      />
    </SafeAreaView>
  );
}
