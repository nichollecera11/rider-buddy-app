import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ltoApi } from "../../api/lto";
import { fetchBrands, registerMotorcycle } from "../../api/motorcycles";
import { COLORS } from "../../constants/theme";
import { motorcycleRegisterStyles as styles } from "../../styles/motorcycle-register.styles";
import type {
  LtoConfidenceLevel,
  LtoScanData,
  LtoScanFieldKey,
  LtoUploadFile,
} from "../../types/lto";
import { Brand, RegisterMotorcyclePayload } from "../../types/motorcycle";

const TRANSMISSIONS = [
  { label: "Manual", value: "manual" },
  { label: "Automatic", value: "automatic" },
  { label: "Semi-Automatic", value: "semi_automatic" },
  { label: "Electric / None", value: "none_electric" },
];

const FUEL_TYPES = [
  { label: "Gasoline", value: "gasoline" },
  { label: "Electric", value: "electric" },
];

type ScanBannerState =
  | { kind: "idle" }
  | { kind: "success"; filledCount: number; warnings: string[] }
  | { kind: "rejected"; badge: string; message: string }
  | { kind: "fallback"; message: string };

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "decimal-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  needsCheck?: boolean;
};

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  autoCapitalize = "sentences",
  needsCheck = false,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.labelInline}>{label}</Text>
        {needsCheck && (
          <View style={styles.checkBadge}>
            <Ionicons
              name="alert-circle-outline"
              size={12}
              color={COLORS.warning}
            />
            <Text style={styles.checkBadgeText}>Check</Text>
          </View>
        )}
      </View>
      <TextInput
        style={[styles.input, needsCheck && styles.inputNeedsCheck]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

function toUploadFile(asset: ImagePicker.ImagePickerAsset): LtoUploadFile {
  const uri = asset.uri;
  const extMatch = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const ext = (extMatch?.[1] || "jpg").toLowerCase();
  const mime =
    asset.mimeType ||
    (ext === "png"
      ? "image/png"
      : ext === "webp"
        ? "image/webp"
        : "image/jpeg");

  return {
    uri,
    name: asset.fileName || `cr-scan-${Date.now()}.${ext}`,
    type: mime,
  };
}

function normalizeBrandText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function matchBrandFromMake(make: string, brandList: Brand[]): Brand | null {
  const trimmed = make.trim();
  if (!trimmed || brandList.length === 0) return null;

  const lower = trimmed.toLowerCase();
  const exact = brandList.find((b) => b.name.trim().toLowerCase() === lower);
  if (exact) return exact;

  const normalizedMake = normalizeBrandText(trimmed);
  const exactNormalized = brandList.find(
    (b) => normalizeBrandText(b.name) === normalizedMake,
  );
  if (exactNormalized) return exactNormalized;

  const token = lower.split(/\s+/)[0];
  const startsWith = brandList.find((b) => {
    const bNorm = normalizeBrandText(b.name);
    return (
      bNorm.length >= 3 &&
      (normalizedMake.includes(bNorm) ||
        bNorm.includes(normalizedMake) ||
        b.name.toLowerCase() === token)
    );
  });

  return startsWith || null;
}

function formatTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function RegisterMotorcycleScreen() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandSearch, setBrandSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [brandModalVisible, setBrandModalVisible] = useState(false);

  const [model, setModel] = useState("");
  const [yearModel, setYearModel] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [engineCapacity, setEngineCapacity] = useState("");
  const [transmission, setTransmission] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [color, setColor] = useState("");
  const [engineNumber, setEngineNumber] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [lastRegistrationDate, setLastRegistrationDate] = useState("");
  const [insuranceExpiry, setInsuranceExpiry] = useState("");
  const [currentOdometer, setCurrentOdometer] = useState("");

  const [isMain, setIsMain] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const [loadingBrands, setLoadingBrands] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // AI CR Scanner State
  const [scanningCr, setScanningCr] = useState(false);
  const [scannedCrUri, setScannedCrUri] = useState<string | null>(null);
  const [scanBanner, setScanBanner] = useState<ScanBannerState>({
    kind: "idle",
  });
  const [pendingMake, setPendingMake] = useState<string | null>(null);
  const [fieldConfidence, setFieldConfidence] = useState<
    Partial<Record<LtoScanFieldKey, LtoConfidenceLevel>>
  >({});

  useEffect(() => {
    loadBrands();
  }, []);

  useEffect(() => {
    if (pendingMake && brands.length > 0 && !selectedBrand) {
      const matched = matchBrandFromMake(pendingMake, brands);
      if (matched) {
        setSelectedBrand(matched);
      }
      setPendingMake(null);
    }
  }, [brands, pendingMake, selectedBrand]);

  async function loadBrands() {
    try {
      const data = await fetchBrands();
      setBrands(data);
    } catch {
      Alert.alert(
        "Unable to Load Brands",
        "Please check your connection and try again.",
      );
    } finally {
      setLoadingBrands(false);
    }
  }

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase();
    if (!query) return brands;
    return brands.filter((brand) => brand.name.toLowerCase().includes(query));
  }, [brands, brandSearch]);

  function clearConfidence(key: LtoScanFieldKey) {
    setFieldConfidence((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function needsCheck(key: LtoScanFieldKey): boolean {
    const level = fieldConfidence[key];
    return level === "medium" || level === "low";
  }

  function applyCrScanData(data: LtoScanData) {
    const f = data.fields;
    const c = data.confidence;
    const warnings = [...(data.warnings || [])];
    const nextConfidence: Partial<Record<LtoScanFieldKey, LtoConfidenceLevel>> =
      {};
    let filledCount = 0;

    if (f.make) {
      if (brands.length > 0) {
        const matched = matchBrandFromMake(f.make, brands);
        if (matched) {
          setSelectedBrand(matched);
          nextConfidence.make = c.make;
          filledCount += 1;
        } else {
          warnings.push(
            `CR Make "${f.make}" wasn't matched automatically — please select your brand below.`,
          );
          nextConfidence.make = "low";
        }
      } else {
        setPendingMake(f.make);
        nextConfidence.make = c.make;
        filledCount += 1;
      }
    }

    if (f.series) {
      setModel(f.series);
      nextConfidence.series = c.series;
      filledCount += 1;
    }

    if (f.year_model) {
      setYearModel(f.year_model);
      nextConfidence.year_model = c.year_model;
      filledCount += 1;
    }

    if (f.plate_number) {
      setPlateNumber(f.plate_number.toUpperCase());
      nextConfidence.plate_number = c.plate_number;
      filledCount += 1;
    }

    if (f.color) {
      setColor(formatTitleCase(f.color));
      nextConfidence.color = c.color;
      filledCount += 1;
    }

    if (f.engine_capacity) {
      setEngineCapacity(f.engine_capacity);
      nextConfidence.engine_capacity = c.engine_capacity;
      filledCount += 1;
    }

    if (f.fuel_type === "gasoline" || f.fuel_type === "electric") {
      setFuelType(f.fuel_type);
      nextConfidence.fuel_type = c.fuel_type;
      filledCount += 1;
    }

    if (f.engine_number) {
      setEngineNumber(f.engine_number.toUpperCase());
      nextConfidence.engine_number = c.engine_number;
      filledCount += 1;
    }

    if (f.chassis_number) {
      setChassisNumber(f.chassis_number.toUpperCase());
      nextConfidence.chassis_number = c.chassis_number;
      filledCount += 1;
    }

    if (f.cr_date) {
      setLastRegistrationDate(f.cr_date);
      nextConfidence.cr_date = c.cr_date;
      filledCount += 1;
    }

    setFieldConfidence(nextConfidence);
    setScanBanner({
      kind: "success",
      filledCount,
      warnings,
    });
  }

  async function handleScanCr(source: "camera" | "gallery") {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Needed",
        `Please allow ${source === "camera" ? "camera" : "photo library"} access to scan your Certificate of Registration (CR).`,
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.78,
            exif: false,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.78,
          });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    if (
      (asset.width && asset.width < 400) ||
      (asset.height && asset.height < 300)
    ) {
      setScanBanner({
        kind: "rejected",
        badge: "LOW RES",
        message:
          "Photo resolution is too small to read your CR numbers. Retake closer in bright lighting.",
      });
      return;
    }

    const uploadFile = toUploadFile(asset);
    setScanningCr(true);
    setScanBanner({ kind: "idle" });

    try {
      const response = await ltoApi.scanDocument("cr", uploadFile);
      const data = response.data;

      if (!data.accepted) {
        const badge =
          data.rejection_code === "DOCUMENT_BLURRY"
            ? "BLURRY PHOTO"
            : data.rejection_code === "WRONG_DOCUMENT_SLOT"
              ? "WRONG DOC"
              : "INVALID DOC";

        setScannedCrUri(null);
        setScanBanner({
          kind: "rejected",
          badge,
          message:
            data.rejection_reason ||
            "Please take a clear photo of your LTO Certificate of Registration (CR).",
        });
        return;
      }

      setScannedCrUri(uploadFile.uri);
      applyCrScanData(data);
    } catch (error) {
      const errData = (
        error as {
          response?: {
            status?: number;
            data?: {
              message?: string;
              code?: string;
              data?: LtoScanData;
            };
          };
        }
      ).response;

      if (errData?.status === 422 && errData.data?.data) {
        const scan = errData.data.data;
        const code = errData.data.code || scan.rejection_code;
        const badge =
          code === "DOCUMENT_BLURRY"
            ? "BLURRY PHOTO"
            : code === "WRONG_DOCUMENT_SLOT"
              ? "WRONG DOC"
              : "INVALID DOC";

        setScannedCrUri(null);
        setScanBanner({
          kind: "rejected",
          badge,
          message:
            scan.rejection_reason ||
            errData.data.message ||
            "Could not verify this CR photo. Retake in bright, even lighting.",
        });
      } else {
        setScanBanner({
          kind: "fallback",
          message:
            errData?.data?.message ||
            "AI scanner is temporarily unavailable. You can still enter your motorcycle details manually below.",
        });
      }
    } finally {
      setScanningCr(false);
    }
  }

  function selectOption(
    value: string,
    currentValue: string,
    setter: (value: string) => void,
    confidenceKey?: LtoScanFieldKey,
  ) {
    setter(currentValue === value ? "" : value);
    if (confidenceKey) clearConfidence(confidenceKey);
  }

  async function handleRegister() {
    if (!selectedBrand) {
      Alert.alert("Required Field", "Please select a motorcycle brand.");
      return;
    }

    if (!model.trim() || !plateNumber.trim()) {
      Alert.alert(
        "Required Fields",
        "Please enter the motorcycle model and plate number.",
      );
      return;
    }

    if (
      (engineCapacity.trim() && !Number.isInteger(Number(engineCapacity))) ||
      (currentOdometer.trim() && !Number.isInteger(Number(currentOdometer)))
    ) {
      Alert.alert(
        "Invalid Number",
        "Engine capacity and odometer must be whole numbers.",
      );
      return;
    }

    const payload: RegisterMotorcyclePayload = {
      brand_id: selectedBrand.id,
      model: model.trim(),
      plate_number: plateNumber.trim().toUpperCase(),
      is_main: isMain,
      is_active: isActive,
    };

    if (yearModel.trim()) payload.year_model = yearModel.trim();
    if (engineCapacity.trim()) payload.engine_capacity = Number(engineCapacity);
    if (transmission)
      payload.transmission =
        transmission as RegisterMotorcyclePayload["transmission"];
    if (fuelType)
      payload.fuel_type = fuelType as RegisterMotorcyclePayload["fuel_type"];
    if (color.trim()) payload.color = color.trim();
    if (engineNumber.trim()) payload.engine_number = engineNumber.trim();
    if (chassisNumber.trim()) payload.chassis_number = chassisNumber.trim();
    if (lastRegistrationDate.trim())
      payload.last_registration_date = lastRegistrationDate.trim();
    if (insuranceExpiry.trim())
      payload.insurance_expiry = insuranceExpiry.trim();
    if (currentOdometer.trim())
      payload.current_odometer = Number(currentOdometer);

    setSubmitting(true);

    try {
      await registerMotorcycle(payload);

      Alert.alert(
        "Motorcycle Registered",
        "Your motorcycle has been added to your garage.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      const response = (
        error as {
          response?: {
            data?: {
              message?: string;
              errors?: Record<string, string[]>;
            };
          };
        }
      ).response?.data;

      const validationErrors = response?.errors;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0]?.[0];

        Alert.alert(
          "Registration Failed",
          firstError || "Please check the information you entered.",
        );
      } else {
        Alert.alert(
          "Registration Failed",
          response?.message || "Something went wrong. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  function renderChoice(
    label: string,
    value: string,
    currentValue: string,
    setter: (value: string) => void,
    confidenceKey?: LtoScanFieldKey,
  ) {
    const selected = currentValue === value;

    return (
      <Pressable
        key={value}
        onPress={() => selectOption(value, currentValue, setter, confidenceKey)}
        style={[styles.choice, selected && styles.choiceSelected]}
      >
        <Text
          style={[styles.choiceText, selected && styles.choiceTextSelected]}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={COLORS.textDark} />
          </Pressable>

          <Text style={styles.topTitle}>Register Motorcycle</Text>
          <View style={styles.backButtonPlaceholder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.headerEyebrow}>NEW VEHICLE</Text>
          <Text style={styles.pageTitle}>Add Your Motorcycle</Text>
          <Text style={styles.subtitle}>
            Scan your LTO Certificate of Registration (CR) to auto-fill accurate
            bike specs, or enter them manually below.
          </Text>

          {/* AI CR AUTO-FILL CARD */}
          <View style={styles.aiCard}>
            <View style={styles.aiCardTopRow}>
              <View style={styles.aiEyebrowPill}>
                <Ionicons name="sparkles" size={12} color={COLORS.primary} />
                <Text style={styles.aiEyebrowText}>AI CR AUTO-FILL</Text>
              </View>
            </View>

            <Text style={styles.aiTitle}>Scan Certificate of Registration</Text>
            <Text style={styles.aiSubtitle}>
              Auto-fills Make, Model, Year, Plate, Color, Displacement, Fuel,
              Engine No., and Chassis No. directly from your LTO CR.
            </Text>

            <View style={styles.aiActionRow}>
              <Pressable
                style={[
                  styles.aiPrimaryBtn,
                  scanningCr && styles.submitButtonDisabled,
                ]}
                onPress={() => handleScanCr("camera")}
                disabled={scanningCr}
              >
                <Ionicons
                  name="camera-outline"
                  size={16}
                  color={COLORS.darkBg}
                />
                <Text style={styles.aiPrimaryBtnText}>
                  {scannedCrUri ? "Rescan CR" : "Scan CR"}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.aiSecondaryBtn,
                  scanningCr && styles.submitButtonDisabled,
                ]}
                onPress={() => handleScanCr("gallery")}
                disabled={scanningCr}
              >
                <Ionicons
                  name="images-outline"
                  size={16}
                  color={COLORS.textLight}
                />
                <Text style={styles.aiSecondaryBtnText}>Upload Photo</Text>
              </Pressable>
            </View>

            {scanningCr && (
              <View style={styles.aiScanningBox}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.aiScanningText}>
                  Reading your LTO Certificate of Registration...
                </Text>
              </View>
            )}

            {scannedCrUri && !scanningCr && (
              <View style={styles.aiPreviewRow}>
                <Image
                  source={{ uri: scannedCrUri }}
                  style={styles.aiPreviewThumb}
                />
                <View style={styles.aiPreviewInfo}>
                  <Text style={styles.aiPreviewLabel}>CR Photo Verified</Text>
                  <Text style={styles.aiPreviewSub}>
                    Double-check highlighted fields before registering.
                  </Text>
                </View>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={COLORS.success}
                />
              </View>
            )}

            {scanBanner.kind === "success" && (
              <View style={styles.aiBannerSuccess}>
                <View style={styles.aiBannerHeader}>
                  <View style={styles.aiBannerTitleRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color={COLORS.success}
                    />
                    <Text style={styles.aiBannerTitle}>
                      AI Auto-Filled {scanBanner.filledCount} Fields — Review
                      Below
                    </Text>
                  </View>
                </View>
                <Text style={styles.aiBannerText}>
                  Verify every field carefully—motorcycle specs are locked once
                  saved. Add your Transmission and Odometer if needed.
                </Text>
                {scanBanner.warnings.map((warning, idx) => (
                  <Text key={idx} style={styles.aiWarningItem}>
                    • {warning}
                  </Text>
                ))}
              </View>
            )}

            {scanBanner.kind === "rejected" && (
              <View style={styles.aiBannerError}>
                <View style={styles.aiBannerHeader}>
                  <View style={styles.aiBannerTitleRow}>
                    <Ionicons name="close-circle" size={16} color="#FCA5A5" />
                    <Text style={styles.aiBannerTitle}>
                      AI Quality Check Failed
                    </Text>
                  </View>
                  <View style={styles.aiBannerBadge}>
                    <Text style={styles.aiBannerBadgeText}>
                      {scanBanner.badge}
                    </Text>
                  </View>
                </View>
                <Text style={styles.aiBannerText}>{scanBanner.message}</Text>
              </View>
            )}

            {scanBanner.kind === "fallback" && (
              <View style={styles.aiBannerWarn}>
                <View style={styles.aiBannerHeader}>
                  <View style={styles.aiBannerTitleRow}>
                    <Ionicons
                      name="warning-outline"
                      size={16}
                      color={COLORS.warning}
                    />
                    <Text style={styles.aiBannerTitle}>Manual Entry Mode</Text>
                  </View>
                </View>
                <Text style={styles.aiBannerText}>{scanBanner.message}</Text>
              </View>
            )}
          </View>

          {/* BASIC INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.labelInline}>Brand (Make) *</Text>
                {needsCheck("make") && (
                  <View style={styles.checkBadge}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={12}
                      color={COLORS.warning}
                    />
                    <Text style={styles.checkBadgeText}>Check</Text>
                  </View>
                )}
              </View>

              <Pressable
                style={[
                  styles.selectInput,
                  needsCheck("make") && styles.inputNeedsCheck,
                ]}
                onPress={() => setBrandModalVisible(true)}
              >
                <Text
                  style={[
                    styles.selectText,
                    !selectedBrand && styles.placeholder,
                  ]}
                >
                  {selectedBrand?.name || "Select motorcycle brand"}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={COLORS.textMuted}
                />
              </Pressable>
            </View>

            <FormField
              label="Model (Series) *"
              value={model}
              onChangeText={(v) => {
                setModel(v);
                clearConfidence("series");
              }}
              placeholder="e.g. NMAX, Click 125i, Raider 150"
              needsCheck={needsCheck("series")}
            />

            <FormField
              label="Year Model"
              value={yearModel}
              onChangeText={(v) => {
                setYearModel(v);
                clearConfidence("year_model");
              }}
              placeholder="e.g. 2023"
              keyboardType="numeric"
              needsCheck={needsCheck("year_model")}
            />

            <FormField
              label="Plate Number *"
              value={plateNumber}
              onChangeText={(v) => {
                setPlateNumber(v);
                clearConfidence("plate_number");
              }}
              placeholder="e.g. ABC1234"
              autoCapitalize="characters"
              needsCheck={needsCheck("plate_number")}
            />

            <FormField
              label="Color"
              value={color}
              onChangeText={(v) => {
                setColor(v);
                clearConfidence("color");
              }}
              placeholder="e.g. Matte Black"
              needsCheck={needsCheck("color")}
            />
          </View>

          {/* TECHNICAL INFORMATION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Technical Information</Text>

            <FormField
              label="Engine Capacity (cc)"
              value={engineCapacity}
              onChangeText={(v) => {
                setEngineCapacity(v);
                clearConfidence("engine_capacity");
              }}
              placeholder="e.g. 155"
              keyboardType="numeric"
              needsCheck={needsCheck("engine_capacity")}
            />

            <Text style={styles.label}>Transmission</Text>
            <View style={styles.choiceContainer}>
              {TRANSMISSIONS.map((item) =>
                renderChoice(
                  item.label,
                  item.value,
                  transmission,
                  setTransmission,
                ),
              )}
            </View>

            <View style={styles.labelRow}>
              <Text style={styles.labelInline}>Fuel Type</Text>
              {needsCheck("fuel_type") && (
                <View style={styles.checkBadge}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={12}
                    color={COLORS.warning}
                  />
                  <Text style={styles.checkBadgeText}>Check</Text>
                </View>
              )}
            </View>
            <View style={styles.choiceContainer}>
              {FUEL_TYPES.map((item) =>
                renderChoice(
                  item.label,
                  item.value,
                  fuelType,
                  setFuelType,
                  "fuel_type",
                ),
              )}
            </View>

            <FormField
              label="Current Odometer (km)"
              value={currentOdometer}
              onChangeText={setCurrentOdometer}
              placeholder="e.g. 12450"
              keyboardType="numeric"
            />
          </View>

          {/* IDENTIFICATION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vehicle Identification</Text>

            <FormField
              label="Engine Number"
              value={engineNumber}
              onChangeText={(v) => {
                setEngineNumber(v);
                clearConfidence("engine_number");
              }}
              placeholder="Enter engine number"
              autoCapitalize="characters"
              needsCheck={needsCheck("engine_number")}
            />

            <FormField
              label="Chassis Number"
              value={chassisNumber}
              onChangeText={(v) => {
                setChassisNumber(v);
                clearConfidence("chassis_number");
              }}
              placeholder="Enter chassis number"
              autoCapitalize="characters"
              needsCheck={needsCheck("chassis_number")}
            />
          </View>

          {/* REGISTRATION DETAILS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Registration & Insurance</Text>

            <FormField
              label="Last Registration Date"
              value={lastRegistrationDate}
              onChangeText={(v) => {
                setLastRegistrationDate(v);
                clearConfidence("cr_date");
              }}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
              needsCheck={needsCheck("cr_date")}
            />

            <FormField
              label="Insurance Expiry"
              value={insuranceExpiry}
              onChangeText={setInsuranceExpiry}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
            />
          </View>

          {/* PREFERENCES */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>

            <View style={styles.switchRow}>
              <View style={styles.switchTextContainer}>
                <Text style={styles.switchTitle}>
                  Set as Primary Motorcycle
                </Text>
                <Text style={styles.switchDescription}>
                  Use this motorcycle as your main vehicle.
                </Text>
              </View>

              <Switch
                value={isMain}
                onValueChange={setIsMain}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>

            <View style={[styles.switchRow, styles.switchRowBorder]}>
              <View style={styles.switchTextContainer}>
                <Text style={styles.switchTitle}>Active Motorcycle</Text>
                <Text style={styles.switchDescription}>
                  Mark this motorcycle as active in your garage.
                </Text>
              </View>

              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>
          </View>

          {/* SUBMIT CTA */}
          <Pressable
            style={[
              styles.submitButton,
              submitting && styles.submitButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.darkBg} />
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={COLORS.darkBg}
                />
                <Text style={styles.submitButtonText}>Register Motorcycle</Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* BRAND SELECTION MODAL */}
      <Modal
        visible={brandModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBrandModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setBrandModalVisible(false)}
        >
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Brand</Text>
              <Pressable onPress={() => setBrandModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textDark} />
              </Pressable>
            </View>

            <View style={styles.modalSearchBox}>
              <Ionicons
                name="search-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.modalSearchInput}
                value={brandSearch}
                onChangeText={setBrandSearch}
                placeholder="Search motorcycle brand..."
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            {loadingBrands ? (
              <ActivityIndicator
                size="large"
                color={COLORS.accentPurple}
                style={{ marginVertical: 32 }}
              />
            ) : (
              <FlatList
                data={filteredBrands}
                keyExtractor={(item) => String(item.id)}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const isSelected = selectedBrand?.id === item.id;
                  return (
                    <Pressable
                      style={styles.brandItem}
                      onPress={() => {
                        setSelectedBrand(item);
                        clearConfidence("make");
                        setBrandSearch("");
                        setBrandModalVisible(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.brandItemText,
                          isSelected && styles.brandItemTextSelected,
                        ]}
                      >
                        {item.name}
                      </Text>
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={COLORS.accentPurple}
                        />
                      )}
                    </Pressable>
                  );
                }}
              />
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
