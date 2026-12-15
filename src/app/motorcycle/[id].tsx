import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ltoApi } from "../../api/lto";
import { fetchMotorcycleMaintenanceLogs } from "../../api/maintenance";
import {
  archiveMotorcycle,
  fetchArchivedMotorcycleById,
  fetchMotorcycleById,
  restoreArchivedMotorcycle,
  setPrimaryMotorcycle,
  updateMotorcycleDetails,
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

  const [settingPrimary, setSettingPrimary] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const [restoring, setRestoring] = useState(false);

  // Edit Motorcycle Preferences Modal (Nickname, Odometer, Color)
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [odometerInput, setOdometerInput] = useState("");
  const [colorInput, setColorInput] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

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
  const getApiErrorMessage = (err: unknown, fallback: string): string => {
    if (typeof err === "object" && err !== null && "response" in err) {
      const response = (err as { response?: { data?: { message?: string } } })
        .response;
      if (response?.data?.message) {
        return response.data.message;
      }
    }
    return fallback;
  };

  const handleSetPrimary = async () => {
    if (!motorcycle || settingPrimary || archiving) return;

    try {
      setSettingPrimary(true);
      const updated = await setPrimaryMotorcycle(motorcycle.id);
      setMotorcycle((prev) =>
        prev ? { ...prev, ...updated, is_main: true } : prev,
      );
      Alert.alert(
        "Primary Motorcycle Updated",
        `${motorcycle.brand?.name ?? ""} ${motorcycle.model ?? "This motorcycle"} is now your default bike on Home and SOS dispatch.`.trim(),
      );
    } catch (err) {
      Alert.alert(
        "Update Failed",
        getApiErrorMessage(
          err,
          "Couldn't set this motorcycle as primary. Please try again.",
        ),
      );
    } finally {
      setSettingPrimary(false);
    }
  };

  const handleArchiveMotorcycle = () => {
    if (!motorcycle || archiving || settingPrimary) return;

    Alert.alert(
      "Archive Motorcycle?",
      "This moves the motorcycle out of your active garage and SOS dispatch. All verified service logs, DIY records, and LTO documents remain safely viewable under Archived.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          style: "destructive",
          onPress: async () => {
            try {
              setArchiving(true);
              await archiveMotorcycle(motorcycle.id);
              router.back();
            } catch (err) {
              Alert.alert(
                "Unable to Archive",
                getApiErrorMessage(
                  err,
                  "Couldn't archive this motorcycle. Make sure it has no active consultations.",
                ),
              );
            } finally {
              setArchiving(false);
            }
          },
        },
      ],
    );
  };
  const handleOpenEditModal = () => {
    if (!motorcycle) return;
    setNicknameInput(motorcycle.nickname ?? "");
    setOdometerInput(
      motorcycle.current_odometer != null
        ? String(motorcycle.current_odometer)
        : "",
    );
    setColorInput(motorcycle.color ?? "");
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!motorcycle || savingEdit) return;

    const trimmedOdo = odometerInput.trim();
    let parsedOdometer: number | null = null;

    if (trimmedOdo !== "") {
      const numericOdo = Number(trimmedOdo.replace(/,/g, ""));
      if (!Number.isInteger(numericOdo) || numericOdo < 0) {
        Alert.alert(
          "Invalid Odometer",
          "Please enter a valid whole number (0 or greater) for the odometer reading.",
        );
        return;
      }
      parsedOdometer = numericOdo;
    }

    try {
      setSavingEdit(true);
      const updated = await updateMotorcycleDetails(motorcycle.id, {
        nickname: nicknameInput.trim() || null,
        current_odometer: parsedOdometer,
        color: colorInput.trim() || null,
      });

      setMotorcycle((prev) => (prev ? { ...prev, ...updated } : updated));
      setEditModalVisible(false);
    } catch (err) {
      Alert.alert(
        "Update Failed",
        getApiErrorMessage(
          err,
          "Couldn't save your motorcycle updates. Please try again.",
        ),
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleRestoreMotorcycle = (setAsMain: boolean) => {
    if (!motorcycle || restoring) return;

    Alert.alert(
      setAsMain ? "Restore as Primary Motorcycle?" : "Restore Motorcycle?",
      setAsMain
        ? "This brings the motorcycle back to your active garage and sets it as your default bike on Home and SOS dispatch."
        : "This moves the motorcycle back into your active garage so you can log maintenance and book mechanics for it again.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: setAsMain ? "Restore as Primary" : "Restore",
          onPress: async () => {
            try {
              setRestoring(true);
              await restoreArchivedMotorcycle(motorcycle.id, setAsMain);
              router.back();
            } catch (err) {
              Alert.alert(
                "Restore Failed",
                getApiErrorMessage(
                  err,
                  "Couldn't restore this motorcycle. Please try again.",
                ),
              );
            } finally {
              setRestoring(false);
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
            {motorcycle.nickname?.trim()
              ? motorcycle.nickname
              : `${motorcycle.brand?.name ?? ""} ${motorcycle.model ?? ""}`.trim()}
          </Text>

          {motorcycle.nickname?.trim() ? (
            <Text style={styles.bikeOfficialSub}>
              {motorcycle.brand?.name} {motorcycle.model}
            </Text>
          ) : null}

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

        <View style={styles.specDivider} />

        {/* LTO OR/CR COMPLIANCE VAULT */}
        <LtoVaultCard
          motorcycle={motorcycle}
          isArchived={isArchived}
          record={ltoRecord}
          onSubmitted={(saved) => setLtoRecord(saved)}
        />

        {/* SERVICE HISTORY HEADER */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleGroup}>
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
        {/* VEHICLE MANAGEMENT ACTIONS */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Vehicle Actions</Text>
          <Text style={styles.sectionSubtitle}>
            {isArchived
              ? "Bring this motorcycle back to your active garage"
              : "Update nickname, odometer, primary bike, or archive"}
          </Text>

          <View style={styles.actionsCard}>
            {isArchived ? (
              <>
                <Pressable
                  onPress={() => handleRestoreMotorcycle(true)}
                  disabled={restoring}
                  style={({ pressed }) => [
                    styles.actionRow,
                    pressed && styles.actionRowPressed,
                    restoring && styles.actionRowDisabled,
                  ]}
                >
                  <View
                    style={[styles.actionIconBox, styles.primaryActionIconBox]}
                  >
                    {restoring ? (
                      <ActivityIndicator size="small" color={COLORS.darkBg} />
                    ) : (
                      <Ionicons name="star" size={19} color={COLORS.darkBg} />
                    )}
                  </View>

                  <View style={styles.actionTextGroup}>
                    <Text style={styles.actionTitle}>
                      Restore & Set as Primary
                    </Text>
                    <Text style={styles.actionSubtitle}>
                      Reactivate this bike and make it your default on Home &
                      SOS
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.textMuted}
                  />
                </Pressable>

                <View style={styles.actionDivider} />

                <Pressable
                  onPress={() => handleRestoreMotorcycle(false)}
                  disabled={restoring}
                  style={({ pressed }) => [
                    styles.actionRow,
                    pressed && styles.actionRowPressed,
                    restoring && styles.actionRowDisabled,
                  ]}
                >
                  <View
                    style={[styles.actionIconBox, styles.restoreActionIconBox]}
                  >
                    <Ionicons
                      name="refresh-outline"
                      size={19}
                      color={COLORS.success}
                    />
                  </View>

                  <View style={styles.actionTextGroup}>
                    <Text style={styles.actionTitle}>
                      Restore to Active Garage
                    </Text>
                    <Text style={styles.actionSubtitle}>
                      Move back to active motorcycles without changing primary
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.textMuted}
                  />
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  onPress={handleOpenEditModal}
                  disabled={settingPrimary || archiving}
                  style={({ pressed }) => [
                    styles.actionRow,
                    pressed && styles.actionRowPressed,
                    (settingPrimary || archiving) && styles.actionRowDisabled,
                  ]}
                >
                  <View
                    style={[styles.actionIconBox, styles.editActionIconBox]}
                  >
                    <Ionicons
                      name="create-outline"
                      size={19}
                      color={COLORS.accentPurple}
                    />
                  </View>

                  <View style={styles.actionTextGroup}>
                    <Text style={styles.actionTitle}>
                      Edit Nickname & Odometer
                    </Text>
                    <Text style={styles.actionSubtitle}>
                      Update preferred name, current km reading, or bike color
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.textMuted}
                  />
                </Pressable>

                <View style={styles.actionDivider} />

                {!motorcycle.is_main && (
                  <>
                    <Pressable
                      onPress={handleSetPrimary}
                      disabled={settingPrimary || archiving}
                      style={({ pressed }) => [
                        styles.actionRow,
                        pressed && styles.actionRowPressed,
                        (settingPrimary || archiving) &&
                          styles.actionRowDisabled,
                      ]}
                    >
                      <View
                        style={[
                          styles.actionIconBox,
                          styles.primaryActionIconBox,
                        ]}
                      >
                        {settingPrimary ? (
                          <ActivityIndicator
                            size="small"
                            color={COLORS.darkBg}
                          />
                        ) : (
                          <Ionicons
                            name="star"
                            size={19}
                            color={COLORS.darkBg}
                          />
                        )}
                      </View>

                      <View style={styles.actionTextGroup}>
                        <Text style={styles.actionTitle}>
                          Set as Primary Motorcycle
                        </Text>
                        <Text style={styles.actionSubtitle}>
                          Use as your default bike on Home & SOS dispatch
                        </Text>
                      </View>

                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={COLORS.textMuted}
                      />
                    </Pressable>

                    <View style={styles.actionDivider} />
                  </>
                )}

                <Pressable
                  onPress={handleArchiveMotorcycle}
                  disabled={archiving || settingPrimary}
                  style={({ pressed }) => [
                    styles.actionRow,
                    pressed && styles.actionRowPressed,
                    (archiving || settingPrimary) && styles.actionRowDisabled,
                  ]}
                >
                  <View
                    style={[styles.actionIconBox, styles.archiveActionIconBox]}
                  >
                    {archiving ? (
                      <ActivityIndicator size="small" color={COLORS.danger} />
                    ) : (
                      <Ionicons
                        name="archive-outline"
                        size={19}
                        color={COLORS.danger}
                      />
                    )}
                  </View>

                  <View style={styles.actionTextGroup}>
                    <Text
                      style={[styles.actionTitle, styles.archiveActionTitle]}
                    >
                      Archive Motorcycle
                    </Text>
                    <Text style={styles.actionSubtitle}>
                      Remove from active garage while keeping service & LTO
                      history
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={COLORS.danger}
                  />
                </Pressable>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      <PersonalMaintenanceModal
        visible={diyModalVisible}
        motorcycleId={motorcycle.id}
        currentOdometer={motorcycle.current_odometer}
        editingEntry={editingEntry}
        onClose={() => setDiyModalVisible(false)}
        onSaved={handleDiySaved}
      />

      {/* EDIT NICKNAME, ODOMETER & COLOR MODAL */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!savingEdit) setEditModalVisible(false);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Motorcycle</Text>
              <Pressable
                onPress={() => !savingEdit && setEditModalVisible(false)}
                style={styles.modalCloseBtn}
                accessibilityLabel="Close edit modal"
              >
                <Ionicons name="close" size={18} color={COLORS.textDark} />
              </Pressable>
            </View>

            <View style={styles.modalHintBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={16}
                color={COLORS.accentPurple}
              />
              <Text style={styles.modalHintText}>
                Official registration info (Plate, Engine & Chassis No.) stays
                managed by your LTO OR/CR Vault.
              </Text>
            </View>

            <Text style={styles.fieldLabel}>Preferred Name / Nickname</Text>
            <TextInput
              style={styles.fieldInput}
              value={nicknameInput}
              onChangeText={setNicknameInput}
              placeholder={`e.g. Daily ${motorcycle.model ?? "Bike"}`}
              placeholderTextColor={COLORS.textMuted}
              maxLength={60}
            />

            <Text style={styles.fieldLabel}>Current Odometer (km)</Text>
            <TextInput
              style={styles.fieldInput}
              value={odometerInput}
              onChangeText={(text) =>
                setOdometerInput(text.replace(/[^0-9]/g, ""))
              }
              placeholder="e.g. 12500"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
            />

            <Text style={styles.fieldLabel}>Color (Optional)</Text>
            <TextInput
              style={styles.fieldInput}
              value={colorInput}
              onChangeText={setColorInput}
              placeholder="e.g. Matte Black"
              placeholderTextColor={COLORS.textMuted}
              maxLength={50}
            />

            <View style={styles.modalFooterRow}>
              <Pressable
                onPress={() => setEditModalVisible(false)}
                disabled={savingEdit}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleSaveEdit}
                disabled={savingEdit}
                style={[
                  styles.modalSaveBtn,
                  savingEdit && styles.modalSaveBtnDisabled,
                ]}
              >
                {savingEdit ? (
                  <ActivityIndicator size="small" color={COLORS.darkBg} />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark"
                      size={17}
                      color={COLORS.darkBg}
                    />
                    <Text style={styles.modalSaveText}>Save Changes</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
