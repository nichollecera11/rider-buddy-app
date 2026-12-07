import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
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

import { personalMaintenanceApi } from "../api/personalMaintenance";
import { COLORS } from "../constants/theme";
import { diyStyles as styles } from "../styles/personalMaintenanceModal.styles";
import type { PersonalMaintenanceEntry } from "../types/personalMaintenance";

interface PersonalMaintenanceModalProps {
  visible: boolean;
  motorcycleId: number;
  currentOdometer?: number | null;
  editingEntry: PersonalMaintenanceEntry | null;
  onClose: () => void;
  onSaved: (entry: PersonalMaintenanceEntry, isEdit: boolean) => void;
}

const QUICK_SERVICES = [
  "Engine Oil Change",
  "Chain Clean & Lube",
  "Brake Pads",
  "CVT Cleaning",
  "Tire Replacement",
  "Spark Plug",
];

const getTodayIsoDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function PersonalMaintenanceModal({
  visible,
  motorcycleId,
  currentOdometer,
  editingEntry,
  onClose,
  onSaved,
}: PersonalMaintenanceModalProps) {
  const [serviceType, setServiceType] = useState("");
  const [serviceDate, setServiceDate] = useState(getTodayIsoDate());
  const [odometer, setOdometer] = useState("");
  const [cost, setCost] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!visible) return;

    setErrorMessage("");
    if (editingEntry) {
      setServiceType(editingEntry.service_type || "");
      setServiceDate(
        editingEntry.service_date
          ? editingEntry.service_date.slice(0, 10)
          : getTodayIsoDate(),
      );
      setOdometer(
        editingEntry.odometer_reading != null
          ? String(editingEntry.odometer_reading)
          : "",
      );
      setCost(
        editingEntry.cost != null && editingEntry.cost !== ""
          ? String(editingEntry.cost)
          : "",
      );
      setDescription(editingEntry.description ?? "");
    } else {
      setServiceType("");
      setServiceDate(getTodayIsoDate());
      setOdometer(
        currentOdometer != null && currentOdometer > 0
          ? String(currentOdometer)
          : "",
      );
      setCost("");
      setDescription("");
    }
  }, [visible, editingEntry, currentOdometer]);

  const handleSubmit = async () => {
    const trimmedService = serviceType.trim();
    const trimmedDate = serviceDate.trim();

    if (!trimmedService) {
      setErrorMessage("Please enter or select a service type.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      setErrorMessage("Please enter a valid date in YYYY-MM-DD format.");
      return;
    }

    let parsedOdometer: number | null = null;
    if (odometer.trim() !== "") {
      const num = Number(odometer.trim());
      if (!Number.isInteger(num) || num < 0) {
        setErrorMessage(
          "Odometer reading must be a whole number (0 or higher).",
        );
        return;
      }
      parsedOdometer = num;
    }

    let parsedCost: number | null = null;
    if (cost.trim() !== "") {
      const num = Number(cost.trim());
      if (!Number.isFinite(num) || num < 0) {
        setErrorMessage("Cost must be a valid positive amount.");
        return;
      }
      parsedCost = num;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      const sharedFields = {
        service_type: trimmedService,
        service_date: trimmedDate,
        odometer_reading: parsedOdometer,
        cost: parsedCost,
        description: description.trim() ? description.trim() : null,
      };

      if (editingEntry) {
        const updated = await personalMaintenanceApi.update(
          editingEntry.id,
          sharedFields,
        );
        onSaved(updated, true);
      } else {
        const created = await personalMaintenanceApi.create({
          user_motorcycle_id: motorcycleId,
          ...sharedFields,
        });
        onSaved(created, false);
      }
      onClose();
    } catch (err: any) {
      const apiMsg =
        err?.response?.data?.message ||
        "Couldn't save your maintenance entry. Please check your inputs.";
      setErrorMessage(apiMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable
            style={styles.sheet}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalEyebrow}>PERSONAL LOGBOOK</Text>
                <Text style={styles.modalTitle}>
                  {editingEntry
                    ? "Edit DIY Maintenance"
                    : "Log DIY Maintenance"}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onClose}
                disabled={saving}
              >
                <Ionicons name="close" size={20} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.presetLabel}>Quick Select</Text>
              <View style={styles.presetWrap}>
                {QUICK_SERVICES.map((preset) => {
                  const active = serviceType.trim() === preset;
                  return (
                    <TouchableOpacity
                      key={preset}
                      style={[
                        styles.presetChip,
                        active && styles.presetChipActive,
                      ]}
                      onPress={() => setServiceType(preset)}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          active && styles.presetChipTextActive,
                        ]}
                      >
                        {preset}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Service Performed *</Text>
                <TextInput
                  style={styles.input}
                  value={serviceType}
                  onChangeText={setServiceType}
                  placeholder="e.g. Engine Oil & Filter Change"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Service Date (YYYY-MM-DD) *</Text>
                <TextInput
                  style={styles.input}
                  value={serviceDate}
                  onChangeText={setServiceDate}
                  placeholder="2026-12-06"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="none"
                />
              </View>

              <View style={[styles.fieldGroup, styles.twoColRow]}>
                <View style={styles.halfCol}>
                  <Text style={styles.label}>
                    Odometer (km){" "}
                    <Text style={styles.optionalTag}>(Optional)</Text>
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={odometer}
                    onChangeText={setOdometer}
                    placeholder="e.g. 12500"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                  />
                </View>

                <View style={styles.halfCol}>
                  <Text style={styles.label}>
                    Cost (₱) <Text style={styles.optionalTag}>(Optional)</Text>
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={cost}
                    onChangeText={setCost}
                    placeholder="e.g. 450"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Notes / Parts Used{" "}
                  <Text style={styles.optionalTag}>(Optional)</Text>
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Oil brand, viscosity, parts replaced, or reminders..."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />
              </View>

              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}

              <TouchableOpacity
                style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
                onPress={() => void handleSubmit()}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={COLORS.darkBg} />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={COLORS.darkBg}
                    />
                    <Text style={styles.submitBtnText}>
                      {editingEntry ? "Save Changes" : "Save DIY Entry"}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
