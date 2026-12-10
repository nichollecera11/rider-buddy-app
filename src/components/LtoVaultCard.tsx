import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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

import { ltoApi } from "../api/lto";
import { COLORS } from "../constants/theme";
import { ltoStyles as styles } from "../styles/ltoVault.styles";
import type {
  LtoComplianceRecord,
  LtoDocSlot,
  LtoUploadFile,
} from "../types/lto";
import type { Motorcycle } from "../types/motorcycle";
import { storage } from "../utils/storage";

interface LtoVaultCardProps {
  motorcycle: Motorcycle;
  isArchived: boolean;
  record: LtoComplianceRecord | null;
  onSubmitted: (record: LtoComplianceRecord) => void;
}

const getDefaultNextYearDate = (): string => {
  const next = new Date();
  next.setFullYear(next.getFullYear() + 1);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, "0");
  const d = String(next.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const getTodayDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDate = (raw?: string | null): string => {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getDaysUntilExpiry = (raw?: string | null): number | null => {
  if (!raw) return null;
  const expiry = new Date(raw);
  if (Number.isNaN(expiry.getTime())) return null;
  const diffMs = expiry.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

const toUploadFile = (
  asset: ImagePicker.ImagePickerAsset,
  slot: LtoDocSlot,
): LtoUploadFile => {
  const uri = asset.uri;
  const extMatch = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const rawExt = (extMatch?.[1] || "jpg").toLowerCase();
  const ext = ["jpg", "jpeg", "png", "webp"].includes(rawExt) ? rawExt : "jpg";
  const mime =
    asset.mimeType ||
    (ext === "png"
      ? "image/png"
      : ext === "webp"
        ? "image/webp"
        : "image/jpeg");

  return {
    uri,
    name: `lto_${slot}_${Date.now()}.${ext}`,
    type: mime,
    width: asset.width,
    height: asset.height,
  };
};

export default function LtoVaultCard({
  motorcycle,
  isArchived,
  record,
  onSubmitted,
}: LtoVaultCardProps) {
  // Upload modal state — CR (Permanent)
  const [uploadVisible, setUploadVisible] = useState(false);
  const [mvFileNumber, setMvFileNumber] = useState("");
  const [crNumber, setCrNumber] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [engineNumber, setEngineNumber] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [crFile, setCrFile] = useState<LtoUploadFile | null>(null);

  // Upload modal state — OR (Annual Renewal)
  const [orNumber, setOrNumber] = useState("");
  const [orDate, setOrDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [ltoFieldOffice, setLtoFieldOffice] = useState("");
  const [orFile, setOrFile] = useState<LtoUploadFile | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Private CR & OR image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerDoc, setViewerDoc] = useState<LtoDocSlot>("cr");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const openUploadModal = () => {
    setMvFileNumber(record?.mv_file_number || "");
    setCrNumber(record?.cr_number || "");
    setPlateNumber(record?.plate_number || motorcycle.plate_number || "");
    setEngineNumber(record?.engine_number || motorcycle.engine_number || "");
    setChassisNumber(record?.chassis_number || motorcycle.chassis_number || "");
    setOrNumber(record?.or_number || "");
    setOrDate(record?.or_date ? record.or_date.slice(0, 10) : getTodayDate());
    setExpiryDate(
      record?.registration_expiry
        ? record.registration_expiry.slice(0, 10)
        : getDefaultNextYearDate(),
    );
    setLtoFieldOffice(record?.lto_field_office || "");
    setCrFile(null);
    setOrFile(null);
    setErrorMsg("");
    setUploadVisible(true);
  };

  const openViewerModal = async (doc: LtoDocSlot = "cr") => {
    const token = await storage.getToken();
    setAuthToken(token);
    setViewerDoc(doc);
    setImageFailed(false);
    setImageLoading(true);
    setViewerVisible(true);
  };

  const switchViewerDoc = (doc: LtoDocSlot) => {
    if (doc === viewerDoc) return;
    setViewerDoc(doc);
    setImageFailed(false);
    setImageLoading(true);
  };

  const pickImage = async (slot: LtoDocSlot, source: "camera" | "gallery") => {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Needed",
        `Please allow ${source === "camera" ? "camera" : "photo library"} access to attach your ${slot === "cr" ? "Certificate of Registration (CR)" : "Official Receipt (OR)"}.`,
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.72,
            exif: false,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.75,
          });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (
        (asset.width && asset.width < 400) ||
        (asset.height && asset.height < 300)
      ) {
        Alert.alert(
          "Photo Too Blurry / Small",
          "Please take a clearer, closer photo so all LTO numbers are readable.",
        );
        return;
      }

      const picked = toUploadFile(asset, slot);
      if (slot === "cr") {
        setCrFile(picked);
      } else {
        setOrFile(picked);
      }
      setErrorMsg("");
    }
  };

  const handleSubmit = async () => {
    const mvFile = mvFileNumber.trim();
    const crNo = crNumber.trim();
    const plate = plateNumber.trim();
    const engine = engineNumber.trim();
    const chassis = chassisNumber.trim();
    const orNo = orNumber.trim();
    const orIssued = orDate.trim();
    const expiry = expiryDate.trim();

    if (!mvFile || !crNo || !plate || !engine || !chassis) {
      setErrorMsg(
        "MV File No., CR No., Plate, Engine, and Chassis numbers are all required.",
      );
      return;
    }

    if (!orNo) {
      setErrorMsg("Official Receipt (OR) Number is required.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(orIssued)) {
      setErrorMsg("Enter OR Payment Date in YYYY-MM-DD format.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) {
      setErrorMsg(
        "Enter Registration Expiry (Valid Until) in YYYY-MM-DD format.",
      );
      return;
    }

    if (!crFile) {
      setErrorMsg(
        "Please capture or select your Certificate of Registration (CR) photo.",
      );
      return;
    }

    if (!orFile) {
      setErrorMsg(
        "Please capture or select your latest Official Receipt (OR) photo.",
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const saved = await ltoApi.submit(motorcycle.id, {
        mv_file_number: mvFile,
        cr_number: crNo,
        or_number: orNo,
        or_date: orIssued,
        lto_field_office: ltoFieldOffice.trim() || undefined,
        plate_number: plate,
        engine_number: engine,
        chassis_number: chassis,
        registration_expiry: expiry,
        cr_file: crFile,
        or_file: orFile,
      });
      onSubmitted(saved);
      setUploadVisible(false);
      Alert.alert(
        "CR & OR Submitted",
        "Your Certificate of Registration and Official Receipt are now queued for admin verification.",
      );
    } catch (err: any) {
      const errors = err?.response?.data?.errors;
      const firstValidationError = errors
        ? (Object.values(errors).flat()[0] as string | undefined)
        : undefined;
      setErrorMsg(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not upload your LTO documents. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const daysRemaining = getDaysUntilExpiry(record?.registration_expiry);
  const canUpload = !isArchived && (!record || record.status === "rejected");

  const statusMeta = !record
    ? {
        label: "NOT UPLOADED",
        icon: "document-outline" as const,
        pillStyle: styles.pillUnverified,
        textStyle: styles.textUnverified,
        iconColor: COLORS.accentPurple,
      }
    : record.status === "approved"
      ? {
          label: "VERIFIED",
          icon: "shield-checkmark" as const,
          pillStyle: styles.pillApproved,
          textStyle: styles.textApproved,
          iconColor: COLORS.success,
        }
      : record.status === "rejected"
        ? {
            label: "REJECTED",
            icon: "close-circle" as const,
            pillStyle: styles.pillRejected,
            textStyle: styles.textRejected,
            iconColor: COLORS.danger,
          }
        : {
            label: "PENDING REVIEW",
            icon: "time-outline" as const,
            pillStyle: styles.pillPending,
            textStyle: styles.textPending,
            iconColor: COLORS.warning,
          };

  return (
    <>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.topRow}>
          <View style={styles.titleGroup}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={COLORS.accentPurple}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>DIGITAL VAULT</Text>
              <Text style={styles.cardTitle}>LTO OR/CR Compliance</Text>
            </View>
          </View>

          <View style={[styles.statusPill, statusMeta.pillStyle]}>
            <Ionicons
              name={statusMeta.icon}
              size={12}
              color={statusMeta.iconColor}
            />
            <Text style={[styles.statusText, statusMeta.textStyle]}>
              {statusMeta.label}
            </Text>
          </View>
        </View>

        {/* Body */}
        {!record ? (
          <Text style={styles.emptyCopy}>
            Store a private copy of your LTO OR/CR here to verify ownership and
            track your registration renewal date.
          </Text>
        ) : (
          <>
            <View style={styles.infoGrid}>
              {record.mv_file_number ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>MV File No.</Text>
                  <Text style={styles.infoValue}>{record.mv_file_number}</Text>
                </View>
              ) : null}
              {record.cr_number ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>CR Number</Text>
                  <Text style={styles.infoValue}>{record.cr_number}</Text>
                </View>
              ) : null}
              {record.or_number ? (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Latest OR No.</Text>
                  <Text style={styles.infoValue}>{record.or_number}</Text>
                </View>
              ) : null}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Plate Number</Text>
                <Text style={styles.infoValue}>{record.plate_number}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Engine Number</Text>
                <Text style={styles.infoValue}>{record.engine_number}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Chassis Number</Text>
                <Text style={styles.infoValue}>{record.chassis_number}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Registration Expiry</Text>
                <Text style={styles.infoValue}>
                  {formatDate(record.registration_expiry)}
                </Text>
              </View>
            </View>

            {daysRemaining !== null ? (
              <View
                style={[
                  styles.expiryBanner,
                  daysRemaining <= 0
                    ? styles.expiryBannerDanger
                    : daysRemaining <= 30
                      ? styles.expiryBannerWarn
                      : undefined,
                ]}
              >
                <Ionicons
                  name={
                    daysRemaining <= 0
                      ? "alert-circle"
                      : daysRemaining <= 30
                        ? "warning-outline"
                        : "calendar-outline"
                  }
                  size={16}
                  color={
                    daysRemaining <= 0
                      ? COLORS.danger
                      : daysRemaining <= 30
                        ? COLORS.warning
                        : COLORS.accentPurple
                  }
                />
                <Text style={styles.expiryText}>
                  {daysRemaining <= 0
                    ? "Registration expired — renew with LTO soon."
                    : daysRemaining <= 30
                      ? `Renew soon: ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"} remaining.`
                      : `Valid for ${daysRemaining} days`}
                </Text>
              </View>
            ) : null}

            {record.status === "rejected" && record.rejection_reason ? (
              <View style={styles.rejectionBox}>
                <Text style={styles.rejectionTitle}>Rejection Reason</Text>
                <Text style={styles.rejectionBody}>
                  {record.rejection_reason}
                </Text>
              </View>
            ) : null}
          </>
        )}

        {/* Actions */}
        {(record || canUpload) && (
          <View style={styles.actionRow}>
            {record ? (
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => void openViewerModal()}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.secondaryBtnText}>View OR/CR</Text>
              </TouchableOpacity>
            ) : null}

            {canUpload ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={openUploadModal}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={16}
                  color={COLORS.darkBg}
                />
                <Text style={styles.primaryBtnText}>
                  {record?.status === "rejected"
                    ? "Resubmit OR/CR"
                    : "Upload OR/CR"}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </View>

      {/* UPLOAD / RESUBMIT MODAL */}
      <Modal
        visible={uploadVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => setUploadVisible(false)}
          >
            <Pressable
              style={styles.sheet}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.handleWrap}>
                <View style={styles.handle} />
              </View>

              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.eyebrow}>PRIVATE VAULT UPLOAD</Text>
                  <Text style={styles.modalTitle}>Submit LTO OR/CR</Text>
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setUploadVisible(false)}
                  disabled={submitting}
                >
                  <Ionicons name="close" size={20} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={styles.formScroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {/* SECTION 1: CERTIFICATE OF REGISTRATION (CR) */}
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: COLORS.accentPurple,
                    letterSpacing: 0.6,
                    marginBottom: 8,
                  }}
                >
                  1. CERTIFICATE OF REGISTRATION (CR)
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>MV File Number (15-digit) *</Text>
                  <TextInput
                    style={styles.input}
                    value={mvFileNumber}
                    onChangeText={setMvFileNumber}
                    placeholder="e.g. 1001-00000123456"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>CR Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={crNumber}
                    onChangeText={setCrNumber}
                    placeholder="Top-right CR No. on paper CR"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Plate Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={plateNumber}
                    onChangeText={setPlateNumber}
                    placeholder="e.g. 123 ABC"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Engine Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={engineNumber}
                    onChangeText={setEngineNumber}
                    placeholder="Matches CR Engine No."
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Chassis / VIN Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={chassisNumber}
                    onChangeText={setChassisNumber}
                    placeholder="Matches CR Chassis / 17-char VIN"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Certificate of Registration (CR) Photo *
                  </Text>
                  <View style={styles.photoPickerBox}>
                    {crFile ? (
                      <Image
                        source={{ uri: crFile.uri }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    <View style={styles.pickerBtnRow}>
                      <TouchableOpacity
                        style={styles.cameraBtn}
                        onPress={() => void pickImage("cr", "camera")}
                      >
                        <Ionicons
                          name="camera-outline"
                          size={16}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cameraBtnText}>
                          {crFile ? "Retake CR" : "Camera (CR)"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.galleryBtn}
                        onPress={() => void pickImage("cr", "gallery")}
                      >
                        <Ionicons
                          name="images-outline"
                          size={16}
                          color={COLORS.accentPurple}
                        />
                        <Text style={styles.galleryBtnText}>Gallery</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* SECTION 2: OFFICIAL RECEIPT (OR) */}
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color: COLORS.accentPurple,
                    letterSpacing: 0.6,
                    marginTop: 8,
                    marginBottom: 8,
                  }}
                >
                  2. LATEST OFFICIAL RECEIPT (OR)
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Official Receipt (OR) Number *
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={orNumber}
                    onChangeText={setOrNumber}
                    placeholder="e.g. 0472-25000001234"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    OR Payment Date (YYYY-MM-DD) *
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={orDate}
                    onChangeText={setOrDate}
                    placeholder="2026-12-08"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Valid Until / Registration Expiry (YYYY-MM-DD) *
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={expiryDate}
                    onChangeText={setExpiryDate}
                    placeholder="2027-12-31"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    LTO District / Field Office (Optional)
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={ltoFieldOffice}
                    onChangeText={setLtoFieldOffice}
                    placeholder="e.g. LTO Cagayan de Oro District Office"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Latest Official Receipt (OR) Photo / LTMS Copy *
                  </Text>
                  <View style={styles.photoPickerBox}>
                    {orFile ? (
                      <Image
                        source={{ uri: orFile.uri }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    <View style={styles.pickerBtnRow}>
                      <TouchableOpacity
                        style={styles.cameraBtn}
                        onPress={() => void pickImage("or", "camera")}
                      >
                        <Ionicons
                          name="camera-outline"
                          size={16}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cameraBtnText}>
                          {orFile ? "Retake OR" : "Camera (OR)"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.galleryBtn}
                        onPress={() => void pickImage("or", "gallery")}
                      >
                        <Ionicons
                          name="images-outline"
                          size={16}
                          color={COLORS.accentPurple}
                        />
                        <Text style={styles.galleryBtnText}>Gallery</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {errorMsg ? (
                  <Text style={styles.errorText}>{errorMsg}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    submitting && styles.submitBtnDisabled,
                  ]}
                  onPress={() => void handleSubmit()}
                  disabled={submitting}
                  activeOpacity={0.85}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Ionicons
                        name="shield-checkmark"
                        size={18}
                        color={COLORS.darkBg}
                      />
                      <Text style={styles.primaryBtnText}>
                        Submit for Verification
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* PRIVATE AUTHENTICATED OR/CR IMAGE VIEWER */}
      <Modal
        visible={viewerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerVisible(false)}
      >
        <View style={styles.viewerBackdrop}>
          <View style={styles.viewerHeader}>
            <View
              style={{
                flexDirection: "row",
                gap: 8,
                paddingHorizontal: 16,
                paddingBottom: 12,
              }}
            >
              {(["cr", "or"] as LtoDocSlot[]).map((slot) => {
                const active = viewerDoc === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => switchViewerDoc(slot)}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor: active
                        ? COLORS.primary
                        : "rgba(255,255,255,0.12)",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: active ? COLORS.darkBg : COLORS.textLight,
                      }}
                    >
                      {slot === "cr"
                        ? "Certificate of Registration (CR)"
                        : "Official Receipt (OR)"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.viewerTitle}>Private OR/CR Document</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setViewerVisible(false)}
            >
              <Ionicons name="close" size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          <View style={styles.viewerImageWrap}>
            {imageLoading && !imageFailed ? (
              <ActivityIndicator
                size="large"
                color={COLORS.primary}
                style={{ position: "absolute", zIndex: 2 }}
              />
            ) : null}

            {record && authToken && !imageFailed ? (
              <Image
                key={viewerDoc}
                source={{
                  uri: ltoApi.getImageUrl(record.id, viewerDoc),
                  headers: { Authorization: `Bearer ${authToken}` },
                }}
                style={styles.viewerImage}
                resizeMode="contain"
                onLoadEnd={() => setImageLoading(false)}
                onError={() => {
                  setImageLoading(false);
                  setImageFailed(true);
                }}
              />
            ) : (
              <Text style={{ color: COLORS.textLight, fontSize: 13 }}>
                Unable to load private document image.
              </Text>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
