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
import type { LtoComplianceRecord, LtoUploadFile } from "../types/lto";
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

const toUploadFile = (asset: ImagePicker.ImagePickerAsset): LtoUploadFile => {
  const uri = asset.uri;
  const extMatch = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const rawExt = (extMatch?.[1] || "jpg").toLowerCase();
  const ext = ["jpg", "jpeg", "png"].includes(rawExt) ? rawExt : "jpg";
  const mime = asset.mimeType || (ext === "png" ? "image/png" : "image/jpeg");

  return {
    uri,
    name: `lto_orcr_${Date.now()}.${ext}`,
    type: mime,
  };
};

export default function LtoVaultCard({
  motorcycle,
  isArchived,
  record,
  onSubmitted,
}: LtoVaultCardProps) {
  // Upload modal state
  const [uploadVisible, setUploadVisible] = useState(false);
  const [plateNumber, setPlateNumber] = useState("");
  const [engineNumber, setEngineNumber] = useState("");
  const [chassisNumber, setChassisNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState<LtoUploadFile | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Private OR/CR image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const openUploadModal = () => {
    setPlateNumber(record?.plate_number || motorcycle.plate_number || "");
    setEngineNumber(record?.engine_number || motorcycle.engine_number || "");
    setChassisNumber(record?.chassis_number || motorcycle.chassis_number || "");
    setExpiryDate(
      record?.registration_expiry
        ? record.registration_expiry.slice(0, 10)
        : getDefaultNextYearDate(),
    );
    setFile(null);
    setErrorMsg("");
    setUploadVisible(true);
  };

  const openViewerModal = async () => {
    const token = await storage.getToken();
    setAuthToken(token);
    setImageFailed(false);
    setImageLoading(true);
    setViewerVisible(true);
  };

  const pickImage = async (source: "camera" | "gallery") => {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Needed",
        `Please allow ${source === "camera" ? "camera" : "photo library"} access to attach your OR/CR document.`,
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.72,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.72,
          });

    if (!result.canceled && result.assets?.[0]) {
      setFile(toUploadFile(result.assets[0]));
      setErrorMsg("");
    }
  };

  const handleSubmit = async () => {
    const plate = plateNumber.trim();
    const engine = engineNumber.trim();
    const chassis = chassisNumber.trim();
    const expiry = expiryDate.trim();

    if (!plate || !engine || !chassis) {
      setErrorMsg("Plate, engine, and chassis numbers are all required.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiry)) {
      setErrorMsg("Enter registration expiry in YYYY-MM-DD format.");
      return;
    }

    if (!file) {
      setErrorMsg("Please attach a clear photo of your OR/CR document.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const saved = await ltoApi.submit(motorcycle.id, {
        plate_number: plate,
        engine_number: engine,
        chassis_number: chassis,
        registration_expiry: expiry,
        file,
      });
      onSubmitted(saved);
      setUploadVisible(false);
      Alert.alert(
        "OR/CR Submitted",
        "Your LTO document is now queued for admin verification.",
      );
    } catch (err: any) {
      const errors = err?.response?.data?.errors;
      const firstValidationError = errors
        ? (Object.values(errors).flat()[0] as string | undefined)
        : undefined;
      setErrorMsg(
        firstValidationError ||
          err?.response?.data?.message ||
          "Could not upload your OR/CR document. Please try again.",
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
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Plate Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={plateNumber}
                    onChangeText={setPlateNumber}
                    placeholder="e.g. ABC 1234"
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
                  <Text style={styles.label}>Chassis Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={chassisNumber}
                    onChangeText={setChassisNumber}
                    placeholder="Matches CR Chassis No."
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Registration Expiry (YYYY-MM-DD) *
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
                  <Text style={styles.label}>OR/CR Photo *</Text>
                  <View style={styles.photoPickerBox}>
                    {file ? (
                      <Image
                        source={{ uri: file.uri }}
                        style={styles.previewImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    <View style={styles.pickerBtnRow}>
                      <TouchableOpacity
                        style={styles.cameraBtn}
                        onPress={() => void pickImage("camera")}
                      >
                        <Ionicons
                          name="camera-outline"
                          size={16}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cameraBtnText}>
                          {file ? "Retake" : "Camera"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.galleryBtn}
                        onPress={() => void pickImage("gallery")}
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
                source={{
                  uri: ltoApi.getImageUrl(record.id),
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
