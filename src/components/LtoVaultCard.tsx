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
import { aiScanStyles } from "../styles/ltoAiScan.styles";
import { ltoStyles as styles } from "../styles/ltoVault.styles";
import type {
  LtoComplianceRecord,
  LtoConfidenceLevel,
  LtoDocSlot,
  LtoScanFieldKey,
  LtoUploadFile,
} from "../types/lto";
import type { Motorcycle } from "../types/motorcycle";

interface LtoVaultCardProps {
  motorcycle: Motorcycle;
  isArchived: boolean;
  record: LtoComplianceRecord | null;
  onSubmitted: (record: LtoComplianceRecord) => void;
}

type SlotScanFeedback =
  | { kind: "success"; message: string; warnings: string[] }
  | { kind: "rejected"; tag: string; message: string }
  | { kind: "fallback"; message: string };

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

const rejectionTagLabel = (code?: string | null): string => {
  if (code === "DOCUMENT_BLURRY") return "BLURRY PHOTO";
  if (code === "WRONG_DOCUMENT_SLOT") return "WRONG SLOT";
  return "INVALID DOC";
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

  // AI Vision OCR state
  const [scanningSlot, setScanningSlot] = useState<LtoDocSlot | null>(null);
  const [slotFeedback, setSlotFeedback] = useState<
    Partial<Record<LtoDocSlot, SlotScanFeedback>>
  >({});
  const [fieldConfidence, setFieldConfidence] = useState<
    Partial<Record<LtoScanFieldKey, LtoConfidenceLevel>>
  >({});

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Private CR & OR image viewer state
  // Private CR & OR image viewer state
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerDoc, setViewerDoc] = useState<LtoDocSlot>("cr");
  const [viewerImageUri, setViewerImageUri] = useState<string | null>(null);
  const [viewerError, setViewerError] = useState("");
  const [imageLoading, setImageLoading] = useState(false);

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
    setScanningSlot(null);
    setSlotFeedback({});
    setFieldConfidence({});
    setErrorMsg("");
    setUploadVisible(true);
  };

  const loadViewerDocument = async (doc: LtoDocSlot) => {
    if (!record) return;
    setViewerDoc(doc);
    setViewerImageUri(null);
    setViewerError("");
    setImageLoading(true);

    try {
      const dataUri = await ltoApi.fetchDocumentDataUri(record.id, doc);
      setViewerImageUri(dataUri);
    } catch (err: any) {
      const status = err?.response?.status;
      setViewerError(
        status === 404
          ? `No ${doc.toUpperCase()} image found for this record.`
          : "Unable to load private document image.",
      );
    } finally {
      setImageLoading(false);
    }
  };

  const openViewerModal = async (doc: LtoDocSlot = "cr") => {
    setViewerVisible(true);
    await loadViewerDocument(doc);
  };

  const switchViewerDoc = (doc: LtoDocSlot) => {
    if (doc === viewerDoc && (viewerImageUri || imageLoading)) return;
    void loadViewerDocument(doc);
  };

  const markFieldReviewed = (key: LtoScanFieldKey) => {
    setFieldConfidence((prev) => {
      if (!prev[key] || prev[key] === "high") return prev;
      return { ...prev, [key]: "high" };
    });
  };

  const fieldNeedsReview = (key: LtoScanFieldKey): boolean => {
    const level = fieldConfidence[key];
    return level === "medium" || level === "low";
  };

  const scanAndAttach = async (slot: LtoDocSlot, file: LtoUploadFile) => {
    setScanningSlot(slot);
    setErrorMsg("");
    setSlotFeedback((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });

    try {
      const res = await ltoApi.scanDocument(slot, file);
      const scan = res.data;

      if (slot === "cr") {
        setCrFile(file);
      } else {
        setOrFile(file);
      }

      const nextConfidence: Partial<
        Record<LtoScanFieldKey, LtoConfidenceLevel>
      > = {};
      let filledCount = 0;

      const applyField = (
        key: LtoScanFieldKey,
        setter: (value: string) => void,
        onlyIfEmpty = false,
        currentValue = "",
      ) => {
        const extracted = scan.fields[key];
        if (!extracted) return;
        if (onlyIfEmpty && currentValue.trim() !== "") return;
        setter(extracted);
        nextConfidence[key] = scan.confidence[key] ?? "medium";
        filledCount += 1;
      };

      if (slot === "cr") {
        applyField("mv_file_number", setMvFileNumber);
        applyField("cr_number", setCrNumber);
        applyField("plate_number", setPlateNumber);
        applyField("engine_number", setEngineNumber);
        applyField("chassis_number", setChassisNumber);
        applyField("lto_field_office", setLtoFieldOffice, true, ltoFieldOffice);
      } else {
        applyField("or_number", setOrNumber);
        applyField("or_date", setOrDate);
        applyField("registration_expiry", setExpiryDate);
        applyField("lto_field_office", setLtoFieldOffice);
        applyField("plate_number", setPlateNumber, true, plateNumber);
        applyField("mv_file_number", setMvFileNumber, true, mvFileNumber);
      }

      setFieldConfidence((prev) => ({ ...prev, ...nextConfidence }));
      setSlotFeedback((prev) => ({
        ...prev,
        [slot]: {
          kind: "success",
          message:
            filledCount > 0
              ? `AI verified photo clarity and auto-filled ${filledCount} ${filledCount === 1 ? "field" : "fields"}. Please double-check any amber boxes.`
              : "AI verified your document photo. Please verify the fields below.",
          warnings: scan.warnings ?? [],
        },
      }));
    } catch (err: any) {
      const status: number | undefined = err?.response?.status;
      const body = err?.response?.data;

      if (status === 422 && body?.data?.accepted === false) {
        // Reject blurry, unreadable, or wrong-slot photo cleanly
        if (slot === "cr") {
          setCrFile(null);
        } else {
          setOrFile(null);
        }
        setSlotFeedback((prev) => ({
          ...prev,
          [slot]: {
            kind: "rejected",
            tag: rejectionTagLabel(body?.code ?? body?.data?.rejection_code),
            message:
              body?.message ||
              body?.data?.rejection_reason ||
              "Photo is too blurry or does not match this slot. Please retake a clear photo.",
          },
        }));
        return;
      }

      // Non-rejection failure (rate limit, AI timeout, offline): attach photo & allow manual entry
      if (slot === "cr") {
        setCrFile(file);
      } else {
        setOrFile(file);
      }

      const fallbackMsg =
        status === 429
          ? "AI scan limit reached for this hour. Your photo is attached — please enter details manually."
          : body?.message ||
            "AI auto-fill is temporarily unavailable. Your photo is attached — you can type details manually.";

      setSlotFeedback((prev) => ({
        ...prev,
        [slot]: {
          kind: "fallback",
          message: fallbackMsg,
        },
      }));
    } finally {
      setScanningSlot(null);
    }
  };

  const pickImage = async (slot: LtoDocSlot, source: "camera" | "gallery") => {
    if (scanningSlot !== null) return;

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
            quality: 0.8,
            exif: false,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.8,
          });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (
        (asset.width && asset.width < 400) ||
        (asset.height && asset.height < 300)
      ) {
        if (slot === "cr") setCrFile(null);
        else setOrFile(null);
        setSlotFeedback((prev) => ({
          ...prev,
          [slot]: {
            kind: "rejected",
            tag: "LOW RES",
            message:
              "Photo resolution is too small to read LTO numbers. Move closer and retake in brighter light.",
          },
        }));
        return;
      }

      const picked = toUploadFile(asset, slot);
      await scanAndAttach(slot, picked);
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
        "Please scan or attach a clear Certificate of Registration (CR) photo.",
      );
      return;
    }

    if (!orFile) {
      setErrorMsg(
        "Please scan or attach a clear latest Official Receipt (OR) photo.",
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

  const renderFieldLabel = (label: string, key: LtoScanFieldKey) => {
    const needsReview = fieldNeedsReview(key);
    return (
      <View style={aiScanStyles.labelRow}>
        <Text style={[styles.label, aiScanStyles.labelNoMargin]}>{label}</Text>
        {needsReview ? (
          <View style={aiScanStyles.reviewPill}>
            <Ionicons
              name="alert-circle-outline"
              size={11}
              color={COLORS.warning}
            />
            <Text style={aiScanStyles.reviewPillText}>Check</Text>
          </View>
        ) : null}
      </View>
    );
  };

  const renderSlotFeedback = (slot: LtoDocSlot) => {
    if (scanningSlot === slot) {
      return (
        <View style={aiScanStyles.scanningBox}>
          <ActivityIndicator size="small" color={COLORS.accentPurple} />
          <View style={aiScanStyles.scanningTextWrap}>
            <Text style={aiScanStyles.scanningTitle}>
              AI Inspecting {slot.toUpperCase()} Clarity & Reading Fields...
            </Text>
            <Text style={aiScanStyles.scanningSub}>
              Checking for blur, glare, and auto-filling your form
            </Text>
          </View>
        </View>
      );
    }

    const fb = slotFeedback[slot];
    if (!fb) return null;

    if (fb.kind === "rejected") {
      return (
        <View style={aiScanStyles.rejectedBanner}>
          <View style={aiScanStyles.bannerTopRow}>
            <Ionicons name="close-circle" size={16} color={COLORS.danger} />
            <Text style={aiScanStyles.rejectedTitle}>
              AI Quality Check Failed
            </Text>
            <View style={aiScanStyles.rejectedTag}>
              <Text style={aiScanStyles.rejectedTagText}>{fb.tag}</Text>
            </View>
          </View>
          <Text style={aiScanStyles.rejectedBody}>{fb.message}</Text>
        </View>
      );
    }

    if (fb.kind === "success") {
      return (
        <View style={aiScanStyles.successBanner}>
          <View style={aiScanStyles.bannerTopRow}>
            <Ionicons name="sparkles" size={15} color={COLORS.success} />
            <Text style={aiScanStyles.successTitle}>
              AI Auto-Filled — Review Below
            </Text>
          </View>
          <Text style={aiScanStyles.successBody}>{fb.message}</Text>
          {fb.warnings.map((w, idx) => (
            <Text key={idx} style={aiScanStyles.warningNote}>
              • {w}
            </Text>
          ))}
        </View>
      );
    }

    return (
      <View style={aiScanStyles.fallbackBanner}>
        <Ionicons name="information-circle" size={16} color={COLORS.warning} />
        <Text style={aiScanStyles.fallbackText}>{fb.message}</Text>
      </View>
    );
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
                  name="sparkles-outline"
                  size={16}
                  color={COLORS.darkBg}
                />
                <Text style={styles.primaryBtnText}>
                  {record?.status === "rejected"
                    ? "Resubmit OR/CR"
                    : "Scan / Upload OR/CR"}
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
                  <Text style={styles.eyebrow}>AI-ASSISTED VAULT UPLOAD</Text>
                  <Text style={styles.modalTitle}>Submit LTO OR/CR</Text>
                </View>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setUploadVisible(false)}
                  disabled={submitting || scanningSlot !== null}
                >
                  <Ionicons name="close" size={20} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>

              <ScrollView
                contentContainerStyle={styles.formScroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={aiScanStyles.aiHelperHint}>
                  Snap your CR and OR first — Rider Buddy AI checks photo
                  clarity and auto-fills your registration numbers.
                </Text>

                {/* SECTION 1: CERTIFICATE OF REGISTRATION (CR) */}
                <Text style={aiScanStyles.sectionHeader}>
                  1. CERTIFICATE OF REGISTRATION (CR)
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Scan Certificate of Registration (CR) Photo *
                  </Text>
                  <View style={styles.photoPickerBox}>
                    {renderSlotFeedback("cr")}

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
                        disabled={scanningSlot !== null}
                        onPress={() => void pickImage("cr", "camera")}
                      >
                        <Ionicons
                          name="sparkles"
                          size={16}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cameraBtnText}>
                          {crFile ? "Rescan CR" : "AI Scan CR"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.galleryBtn}
                        disabled={scanningSlot !== null}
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

                <View style={styles.fieldGroup}>
                  {renderFieldLabel(
                    "MV File Number (15-digit) *",
                    "mv_file_number",
                  )}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("mv_file_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={mvFileNumber}
                    onChangeText={(val) => {
                      setMvFileNumber(val);
                      markFieldReviewed("mv_file_number");
                    }}
                    placeholder="e.g. 1001-00000123456"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel("CR Number *", "cr_number")}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("cr_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={crNumber}
                    onChangeText={(val) => {
                      setCrNumber(val);
                      markFieldReviewed("cr_number");
                    }}
                    placeholder="Top-right CR No. on paper CR"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel("Plate Number *", "plate_number")}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("plate_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={plateNumber}
                    onChangeText={(val) => {
                      setPlateNumber(val);
                      markFieldReviewed("plate_number");
                    }}
                    placeholder="e.g. 123 ABC"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel("Engine Number *", "engine_number")}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("engine_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={engineNumber}
                    onChangeText={(val) => {
                      setEngineNumber(val);
                      markFieldReviewed("engine_number");
                    }}
                    placeholder="Matches CR Engine No."
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel("Chassis / VIN Number *", "chassis_number")}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("chassis_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={chassisNumber}
                    onChangeText={(val) => {
                      setChassisNumber(val);
                      markFieldReviewed("chassis_number");
                    }}
                    placeholder="Matches CR Chassis / 17-char VIN"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                {/* SECTION 2: OFFICIAL RECEIPT (OR) */}
                <Text
                  style={[
                    aiScanStyles.sectionHeader,
                    aiScanStyles.sectionHeaderSpaced,
                  ]}
                >
                  2. LATEST OFFICIAL RECEIPT (OR)
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>
                    Scan Latest Official Receipt (OR) / LTMS Copy *
                  </Text>
                  <View style={styles.photoPickerBox}>
                    {renderSlotFeedback("or")}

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
                        disabled={scanningSlot !== null}
                        onPress={() => void pickImage("or", "camera")}
                      >
                        <Ionicons
                          name="sparkles"
                          size={16}
                          color={COLORS.primary}
                        />
                        <Text style={styles.cameraBtnText}>
                          {orFile ? "Rescan OR" : "AI Scan OR"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.galleryBtn}
                        disabled={scanningSlot !== null}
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

                <View style={styles.fieldGroup}>
                  {renderFieldLabel(
                    "Official Receipt (OR) Number *",
                    "or_number",
                  )}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("or_number") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={orNumber}
                    onChangeText={(val) => {
                      setOrNumber(val);
                      markFieldReviewed("or_number");
                    }}
                    placeholder="e.g. 0472-25000001234"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel(
                    "OR Payment Date (YYYY-MM-DD) *",
                    "or_date",
                  )}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("or_date") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={orDate}
                    onChangeText={(val) => {
                      setOrDate(val);
                      markFieldReviewed("or_date");
                    }}
                    placeholder="2026-12-08"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel(
                    "Valid Until / Registration Expiry (YYYY-MM-DD) *",
                    "registration_expiry",
                  )}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("registration_expiry") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={expiryDate}
                    onChangeText={(val) => {
                      setExpiryDate(val);
                      markFieldReviewed("registration_expiry");
                    }}
                    placeholder="2027-12-31"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  {renderFieldLabel(
                    "LTO District / Field Office (Optional)",
                    "lto_field_office",
                  )}
                  <TextInput
                    style={[
                      styles.input,
                      fieldNeedsReview("lto_field_office") &&
                        aiScanStyles.inputNeedsReview,
                    ]}
                    value={ltoFieldOffice}
                    onChangeText={(val) => {
                      setLtoFieldOffice(val);
                      markFieldReviewed("lto_field_office");
                    }}
                    placeholder="e.g. LTO Cagayan de Oro District Office"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                {errorMsg ? (
                  <Text style={styles.errorText}>{errorMsg}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    (submitting || scanningSlot !== null) &&
                      styles.submitBtnDisabled,
                  ]}
                  onPress={() => void handleSubmit()}
                  disabled={submitting || scanningSlot !== null}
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
          {/* Top Row: Title + Close Button */}
          <View style={styles.viewerHeader}>
            <Text style={styles.viewerTitle}>Private OR/CR Document</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setViewerVisible(false)}
              hitSlop={12}
            >
              <Ionicons name="close" size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          {/* Second Row: CR / OR Switcher Tabs */}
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
                    paddingHorizontal: 8,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: active
                      ? COLORS.primary
                      : "rgba(255,255,255,0.12)",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: active ? COLORS.darkBg : COLORS.textLight,
                    }}
                  >
                    {slot === "cr"
                      ? "Certificate (CR)"
                      : "Official Receipt (OR)"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.viewerImageWrap}>
            {imageLoading ? (
              <ActivityIndicator
                size="large"
                color={COLORS.primary}
                style={{ position: "absolute", zIndex: 2 }}
              />
            ) : viewerImageUri ? (
              <Image
                key={`${viewerDoc}-${record?.id}`}
                source={{ uri: viewerImageUri }}
                style={styles.viewerImage}
                resizeMode="contain"
                onError={() => {
                  setViewerImageUri(null);
                  setViewerError("Unable to render private document image.");
                }}
              />
            ) : (
              <Text style={{ color: COLORS.textLight, fontSize: 13 }}>
                {viewerError || "Unable to load private document image."}
              </Text>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
