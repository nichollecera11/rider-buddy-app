import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { profileApi, resolveMediaUrl } from "../../api/profile";
import { KycPhotoCard, toLocalImageFile } from "../../components/KycPhotoCard";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/editProfile.styles";
import {
    GOV_ID_OPTIONS,
    KycSlotKey,
    LocalImageFile,
} from "../../types/mechanic";

type ActiveTab = "info" | "verify";

const RIDER_KYC_DRAFT_KEY = "rider_buddy_rider_kyc_draft_v1";

interface RiderKycDraft {
  phone: string;
  address: string;
  govIdType: string;
  idTypeConfirmed: boolean;
  pendingPhotoSlot: KycSlotKey | null;
  govIdFront: LocalImageFile | null;
  govIdBack: LocalImageFile | null;
  selfieWithId: LocalImageFile | null;
}

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "RB";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function EditProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const { user, capabilities, applyMePayload } = useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    params.tab === "verify" ? "verify" : "info",
  );

  // Basic Profile State
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarFile, setAvatarFile] = useState<LocalImageFile | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>(
    {},
  );

  // Rider KYC State
  const [govIdType, setGovIdType] = useState(
    user?.rider_verification?.gov_id_type || GOV_ID_OPTIONS[0].value,
  );
  const [idTypeConfirmed, setIdTypeConfirmed] = useState(false);
  const [govIdFront, setGovIdFront] = useState<LocalImageFile | null>(null);
  const [govIdBack, setGovIdBack] = useState<LocalImageFile | null>(null);
  const [selfieWithId, setSelfieWithId] = useState<LocalImageFile | null>(null);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycErrors, setKycErrors] = useState<Record<string, string>>({});

  const verificationStatus = capabilities.rider_verification_status;
  const selectedIdOption = useMemo(
    () =>
      GOV_ID_OPTIONS.find((opt) => opt.value === govIdType) ??
      GOV_ID_OPTIONS[0],
    [govIdType],
  );

  const resolvedRemoteAvatar = resolveMediaUrl(user?.avatar_url);
  const activeAvatarUri = removeAvatar
    ? null
    : avatarFile?.uri || resolvedRemoteAvatar;

  // Recover Android camera result & draft if Android restarted the Expo process
  useEffect(() => {
    let mounted = true;

    const recoverDraftAndCamera = async () => {
      try {
        const rawDraft = await SecureStore.getItemAsync(RIDER_KYC_DRAFT_KEY);
        if (!rawDraft || !mounted) return;

        const draft = JSON.parse(rawDraft) as RiderKycDraft;
        if (draft.phone) setPhone(draft.phone);
        if (draft.address) setAddress(draft.address);
        if (draft.govIdType) setGovIdType(draft.govIdType);
        setIdTypeConfirmed(Boolean(draft.idTypeConfirmed));
        if (draft.govIdFront) setGovIdFront(draft.govIdFront);
        if (draft.govIdBack) setGovIdBack(draft.govIdBack);
        if (draft.selfieWithId) setSelfieWithId(draft.selfieWithId);

        if (draft.pendingPhotoSlot) {
          setActiveTab("verify");
          const pendingResults = await ImagePicker.getPendingResultAsync();
          const first = Array.isArray(pendingResults)
            ? pendingResults[0]
            : null;

          if (
            first &&
            "assets" in first &&
            !first.canceled &&
            first.assets?.[0]
          ) {
            const recovered = toLocalImageFile(
              first.assets[0],
              draft.pendingPhotoSlot,
            );

            if (draft.pendingPhotoSlot === "gov_id_front") {
              setGovIdFront(recovered);
            } else if (draft.pendingPhotoSlot === "gov_id_back") {
              setGovIdBack(recovered);
            } else if (draft.pendingPhotoSlot === "selfie_with_id") {
              setSelfieWithId(recovered);
            }
          }

          await SecureStore.setItemAsync(
            RIDER_KYC_DRAFT_KEY,
            JSON.stringify({ ...draft, pendingPhotoSlot: null }),
          );
        }
      } catch (e) {
        console.warn("Could not recover Rider KYC draft:", e);
      }
    };

    recoverDraftAndCamera();
    return () => {
      mounted = false;
    };
  }, []);

  const persistKycDraftBeforeCamera = async (slotKey: KycSlotKey) => {
    const draft: RiderKycDraft = {
      phone,
      address,
      govIdType,
      idTypeConfirmed,
      pendingPhotoSlot: slotKey,
      govIdFront,
      govIdBack,
      selfieWithId,
    };

    try {
      await SecureStore.setItemAsync(
        RIDER_KYC_DRAFT_KEY,
        JSON.stringify(draft),
      );
    } catch {
      // Non-blocking safeguard
    }
  };

  const pickAvatar = async (source: "camera" | "gallery") => {
    if (source === "camera") {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Camera Permission Needed",
          "Allow camera access to take a profile photo.",
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.75,
        cameraType: ImagePicker.CameraType.front,
      });

      if (!result.canceled && result.assets?.[0]) {
        setAvatarFile(toLocalImageFile(result.assets[0], "avatar"));
        setRemoveAvatar(false);
        setProfileErrors((prev) => ({ ...prev, avatar: "" }));
      }
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Photo Library Permission Needed",
        "Allow gallery access to select a profile photo.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.75,
    });

    if (!result.canceled && result.assets?.[0]) {
      setAvatarFile(toLocalImageFile(result.assets[0], "avatar"));
      setRemoveAvatar(false);
      setProfileErrors((prev) => ({ ...prev, avatar: "" }));
    }
  };

  const handleSaveProfile = async () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Please enter your full name (at least 2 characters).";
    }
    if (phone.trim()) {
      const cleaned = phone.replace(/[\s\-()]+/g, "");
      if (!/^(\+639|09)\d{9}$/.test(cleaned)) {
        nextErrors.phone =
          "Enter a valid PH mobile number (e.g., 09171234567).";
      }
    }
    if (address.trim() && address.trim().length < 5) {
      nextErrors.address = "Enter a complete barangay/city address.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setProfileErrors(nextErrors);
      return;
    }

    setProfileErrors({});
    setSavingProfile(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("phone", phone.trim());
      formData.append("address", address.trim());
      formData.append("bio", bio.trim());

      if (avatarFile) {
        formData.append("avatar", {
          uri: avatarFile.uri,
          name: avatarFile.name,
          type: avatarFile.type,
        } as any);
      } else if (removeAvatar) {
        formData.append("remove_avatar", "1");
      }

      const result = await profileApi.updateProfile(formData);
      await applyMePayload(result.data);
      setAvatarFile(null);
      setRemoveAvatar(false);

      Alert.alert("Profile Saved", result.message);
    } catch (error: any) {
      const serverErrors = error?.response?.data?.errors;
      if (serverErrors && typeof serverErrors === "object") {
        const mapped: Record<string, string> = {};
        Object.keys(serverErrors).forEach((key) => {
          mapped[key] = Array.isArray(serverErrors[key])
            ? serverErrors[key][0]
            : String(serverErrors[key]);
        });
        setProfileErrors(mapped);
      } else {
        Alert.alert(
          "Update Failed",
          error?.response?.data?.message ||
            "Could not update your profile right now.",
        );
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitVerification = async () => {
    const nextErrors: Record<string, string> = {};
    const cleanedPhone = phone.replace(/[\s\-()]+/g, "");

    if (!cleanedPhone || !/^(\+639|09)\d{9}$/.test(cleanedPhone)) {
      nextErrors.phone = "Enter a valid PH mobile number (e.g., 09171234567).";
    }
    if (!address.trim() || address.trim().length < 5) {
      nextErrors.address = "Enter your current barangay/city address.";
    }
    if (!idTypeConfirmed) {
      nextErrors.idTypeConfirmed =
        "Confirm that your live photos match the selected government ID.";
    }
    if (!govIdFront) {
      nextErrors.gov_id_front = "Capture the FRONT of your selected ID.";
    }
    if (!govIdBack) {
      nextErrors.gov_id_back = "Capture the BACK of your selected ID.";
    }
    if (!selfieWithId) {
      nextErrors.selfie_with_id =
        "Capture a live selfie holding your selected ID.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setKycErrors(nextErrors);
      return;
    }

    setKycErrors({});
    setSubmittingKyc(true);

    try {
      const formData = new FormData();
      formData.append("gov_id_type", govIdType);
      formData.append("phone", cleanedPhone);
      formData.append("address", address.trim());

      formData.append("gov_id_front", {
        uri: govIdFront!.uri,
        name: govIdFront!.name,
        type: govIdFront!.type,
      } as any);
      formData.append("gov_id_back", {
        uri: govIdBack!.uri,
        name: govIdBack!.name,
        type: govIdBack!.type,
      } as any);
      formData.append("selfie_with_id", {
        uri: selfieWithId!.uri,
        name: selfieWithId!.name,
        type: selfieWithId!.type,
      } as any);

      const result = await profileApi.submitRiderVerification(formData);
      await applyMePayload(result.data);
      await SecureStore.deleteItemAsync(RIDER_KYC_DRAFT_KEY).catch(() => {});

      setGovIdFront(null);
      setGovIdBack(null);
      setSelfieWithId(null);

      Alert.alert("Verification Submitted", result.message);
    } catch (error: any) {
      const serverErrors = error?.response?.data?.errors;
      if (serverErrors && typeof serverErrors === "object") {
        const mapped: Record<string, string> = {};
        Object.keys(serverErrors).forEach((key) => {
          mapped[key] = Array.isArray(serverErrors[key])
            ? serverErrors[key][0]
            : String(serverErrors[key]);
        });
        setKycErrors(mapped);
      } else {
        Alert.alert(
          "Verification Failed",
          error?.response?.data?.message ||
            "Could not submit your verification documents right now.",
        );
      }
    } finally {
      setSubmittingKyc(false);
    }
  };

  const canSubmitKyc =
    verificationStatus === "none" || verificationStatus === "rejected";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>
        <View style={styles.headerTextGroup}>
          <Text style={styles.headerEyebrow}>RIDER IDENTITY</Text>
          <Text style={styles.headerTitle}>Edit Profile & Verification</Text>
        </View>
      </View>

      {/* Segmented Switch */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "info" && styles.tabBtnActive]}
          onPress={() => setActiveTab("info")}
          activeOpacity={0.85}
        >
          <Ionicons
            name="person-outline"
            size={16}
            color={activeTab === "info" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "info" && styles.tabTextActive,
            ]}
          >
            Basic Info
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === "verify" && styles.tabBtnActive]}
          onPress={() => setActiveTab("verify")}
          activeOpacity={0.85}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={activeTab === "verify" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "verify" && styles.tabTextActive,
            ]}
          >
            Rider ID
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeTab === "info" ? (
            <>
              {/* Avatar Section */}
              <View style={styles.avatarCard}>
                <View style={styles.avatarFrame}>
                  {activeAvatarUri ? (
                    <Image
                      source={{ uri: activeAvatarUri }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Text style={styles.avatarInitials}>
                      {getInitials(name || user?.name)}
                    </Text>
                  )}
                </View>

                <Text style={styles.avatarHint}>
                  JPG, PNG, or WEBP up to 3MB (min 100×100 px)
                </Text>

                {profileErrors.avatar ? (
                  <Text style={[styles.errorText, { marginBottom: 10 }]}>
                    {profileErrors.avatar}
                  </Text>
                ) : null}

                <View style={styles.avatarActionRow}>
                  <TouchableOpacity
                    style={styles.avatarBtnPrimary}
                    onPress={() => pickAvatar("camera")}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={15}
                      color={COLORS.primary}
                    />
                    <Text style={styles.avatarBtnPrimaryText}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.avatarBtnSecondary}
                    onPress={() => pickAvatar("gallery")}
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="images-outline"
                      size={15}
                      color={COLORS.accentPurple}
                    />
                    <Text style={styles.avatarBtnSecondaryText}>Gallery</Text>
                  </TouchableOpacity>

                  {activeAvatarUri ? (
                    <TouchableOpacity
                      style={styles.avatarBtnDanger}
                      onPress={() => {
                        setAvatarFile(null);
                        setRemoveAvatar(true);
                      }}
                      activeOpacity={0.85}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color={COLORS.danger}
                      />
                      <Text style={styles.avatarBtnDangerText}>Remove</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>

              {/* Basic Information Card */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Basic Information</Text>
                <Text style={styles.cardSubtitle}>
                  Your contact number and area are used for SOS dispatch and
                  Rider Buy & Sell meetups.
                </Text>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      Boolean(profileErrors.name) && styles.inputError,
                    ]}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g., Juan Dela Cruz"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {profileErrors.name ? (
                    <Text style={styles.errorText}>{profileErrors.name}</Text>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Email Address</Text>
                  <TextInput
                    style={[styles.input, styles.inputReadonly]}
                    value={user?.email ?? ""}
                    editable={false}
                  />
                  <Text style={styles.helperText}>
                    Account email cannot be changed here.
                  </Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>PH Mobile Number *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      Boolean(profileErrors.phone) && styles.inputError,
                    ]}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    placeholder="09171234567"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {profileErrors.phone ? (
                    <Text style={styles.errorText}>{profileErrors.phone}</Text>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Address / Barangay & City *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      Boolean(profileErrors.address) && styles.inputError,
                    ]}
                    value={address}
                    onChangeText={setAddress}
                    placeholder="e.g., Brgy. Carmen, Cagayan de Oro City"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {profileErrors.address ? (
                    <Text style={styles.errorText}>
                      {profileErrors.address}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Rider Bio (Optional)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      styles.inputMultiline,
                      Boolean(profileErrors.bio) && styles.inputError,
                    ]}
                    value={bio}
                    onChangeText={setBio}
                    multiline
                    maxLength={500}
                    placeholder="Daily commuter, weekend rider, preferred meetup spot..."
                    placeholderTextColor={COLORS.textMuted}
                  />
                  {profileErrors.bio ? (
                    <Text style={styles.errorText}>{profileErrors.bio}</Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryBtn,
                    savingProfile && styles.primaryBtnDisabled,
                  ]}
                  onPress={handleSaveProfile}
                  disabled={savingProfile}
                  activeOpacity={0.85}
                >
                  {savingProfile ? (
                    <ActivityIndicator color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={20}
                        color={COLORS.darkBg}
                      />
                      <Text style={styles.primaryBtnText}>
                        Save Profile Changes
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {/* Status Banner */}
              {verificationStatus === "approved" && (
                <View style={[styles.statusCard, styles.statusApproved]}>
                  <Ionicons
                    name="shield-checkmark"
                    size={26}
                    color={COLORS.success}
                  />
                  <View style={styles.statusTextWrap}>
                    <Text style={styles.statusTitle}>
                      Verified Rider Identity
                    </Text>
                    <Text style={styles.statusBody}>
                      Your government ID has been approved. You now carry the
                      Verified Rider badge and can post listings in Rider Buy &
                      Sell.
                    </Text>
                  </View>
                </View>
              )}

              {verificationStatus === "pending" && (
                <View style={[styles.statusCard, styles.statusPending]}>
                  <Ionicons
                    name="time-outline"
                    size={26}
                    color={COLORS.warning}
                  />
                  <View style={styles.statusTextWrap}>
                    <Text style={styles.statusTitle}>
                      ID Documents Under Review
                    </Text>
                    <Text style={styles.statusBody}>
                      Your live ID captures are securely stored and queued for
                      admin review. Pull to refresh on your Profile screen to
                      check for approval.
                    </Text>
                  </View>
                </View>
              )}

              {verificationStatus === "rejected" && (
                <View style={[styles.statusCard, styles.statusRejected]}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={26}
                    color={COLORS.danger}
                  />
                  <View style={styles.statusTextWrap}>
                    <Text style={styles.statusTitle}>
                      Verification Needs Resubmission
                    </Text>
                    <Text style={styles.statusBody}>
                      Please review the note below and capture fresh, clear live
                      photos of your ID.
                    </Text>
                    {user?.rider_verification?.rejection_reason ? (
                      <View style={styles.rejectionReasonBox}>
                        <Text style={styles.rejectionReasonLabel}>
                          Reviewer Note
                        </Text>
                        <Text style={styles.rejectionReasonText}>
                          {user.rider_verification.rejection_reason}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              )}

              {verificationStatus === "none" && (
                <View style={[styles.statusCard, styles.statusNone]}>
                  <Ionicons
                    name="id-card-outline"
                    size={26}
                    color={COLORS.accentPurple}
                  />
                  <View style={styles.statusTextWrap}>
                    <Text style={styles.statusTitle}>
                      Verify Your Rider Profile
                    </Text>
                    <Text style={styles.statusBody}>
                      Required before posting parts in Rider Buy & Sell. Your ID
                      photos are encrypted on private storage and never shown to
                      other users.
                    </Text>
                  </View>
                </View>
              )}

              {/* Submission Form (shown only when none or rejected) */}
              {canSubmitKyc && (
                <>
                  {/* Contact Confirmation */}
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                      1. Confirm Contact & Area
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      Required so buyers and admins can reach your verified
                      account.
                    </Text>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.label}>PH Mobile Number *</Text>
                      <TextInput
                        style={[
                          styles.input,
                          Boolean(kycErrors.phone) && styles.inputError,
                        ]}
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        placeholder="09171234567"
                        placeholderTextColor={COLORS.textMuted}
                      />
                      {kycErrors.phone ? (
                        <Text style={styles.errorText}>{kycErrors.phone}</Text>
                      ) : null}
                    </View>

                    <View style={[styles.fieldGroup, { marginBottom: 0 }]}>
                      <Text style={styles.label}>Address / Barangay *</Text>
                      <TextInput
                        style={[
                          styles.input,
                          Boolean(kycErrors.address) && styles.inputError,
                        ]}
                        value={address}
                        onChangeText={setAddress}
                        placeholder="e.g., Brgy. Carmen, Cagayan de Oro City"
                        placeholderTextColor={COLORS.textMuted}
                      />
                      {kycErrors.address ? (
                        <Text style={styles.errorText}>
                          {kycErrors.address}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  {/* Government ID Selector */}
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>
                      2. Select Government-Issued ID
                    </Text>
                    <Text style={styles.cardSubtitle}>
                      Choose the exact ID you will capture below.
                    </Text>

                    <View style={styles.chipGrid}>
                      {GOV_ID_OPTIONS.map((option) => {
                        const selected = option.value === govIdType;
                        return (
                          <TouchableOpacity
                            key={option.value}
                            style={[
                              styles.idChip,
                              selected && styles.idChipActive,
                            ]}
                            onPress={() => {
                              setGovIdType(option.value);
                              setIdTypeConfirmed(false);
                            }}
                            activeOpacity={0.85}
                          >
                            <Text
                              style={[
                                styles.idChipText,
                                selected && styles.idChipTextActive,
                              ]}
                            >
                              {option.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.checkpointBox}>
                      <Text style={styles.checkpointTitle}>
                        {selectedIdOption.label} Checkpoints
                      </Text>
                      {selectedIdOption.checkpoints.map((cp) => (
                        <View key={cp} style={styles.checkpointRow}>
                          <Ionicons
                            name="checkmark-circle"
                            size={15}
                            color={COLORS.accentPurple}
                          />
                          <Text style={styles.checkpointText}>{cp}</Text>
                        </View>
                      ))}
                    </View>

                    <TouchableOpacity
                      style={styles.attestationRow}
                      onPress={() => {
                        setIdTypeConfirmed((prev) => !prev);
                        setKycErrors((prev) => ({
                          ...prev,
                          idTypeConfirmed: "",
                        }));
                      }}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={idTypeConfirmed ? "checkbox" : "square-outline"}
                        size={22}
                        color={COLORS.accentPurple}
                      />
                      <Text style={styles.attestationText}>
                        I confirm that the live photos I capture below are my
                        real, valid {selectedIdOption.label}.
                      </Text>
                    </TouchableOpacity>
                    {kycErrors.idTypeConfirmed ? (
                      <Text style={styles.errorText}>
                        {kycErrors.idTypeConfirmed}
                      </Text>
                    ) : null}
                  </View>

                  {/* Live Camera Captures (reusing KycPhotoCard) */}
                  <KycPhotoCard
                    slotKey="gov_id_front"
                    title="Front of Government ID"
                    hint={selectedIdOption.frontCue}
                    required
                    cameraOnly
                    file={govIdFront}
                    errorMessage={kycErrors.gov_id_front}
                    onBeforeLaunchCamera={persistKycDraftBeforeCamera}
                    onChange={(file) => {
                      setGovIdFront(file);
                      setKycErrors((prev) => ({ ...prev, gov_id_front: "" }));
                    }}
                  />

                  <KycPhotoCard
                    slotKey="gov_id_back"
                    title="Back of Government ID"
                    hint={selectedIdOption.backCue}
                    required
                    cameraOnly
                    file={govIdBack}
                    errorMessage={kycErrors.gov_id_back}
                    onBeforeLaunchCamera={persistKycDraftBeforeCamera}
                    onChange={(file) => {
                      setGovIdBack(file);
                      setKycErrors((prev) => ({ ...prev, gov_id_back: "" }));
                    }}
                  />

                  <KycPhotoCard
                    slotKey="selfie_with_id"
                    title="Live Selfie Holding ID"
                    hint="Hold your selected ID next to your face in bright lighting so both your face and ID photo are clearly readable."
                    required
                    cameraOnly
                    useFrontCamera
                    file={selfieWithId}
                    errorMessage={kycErrors.selfie_with_id}
                    onBeforeLaunchCamera={persistKycDraftBeforeCamera}
                    onChange={(file) => {
                      setSelfieWithId(file);
                      setKycErrors((prev) => ({ ...prev, selfie_with_id: "" }));
                    }}
                  />

                  <TouchableOpacity
                    style={[
                      styles.primaryBtn,
                      submittingKyc && styles.primaryBtnDisabled,
                    ]}
                    onPress={handleSubmitVerification}
                    disabled={submittingKyc}
                    activeOpacity={0.85}
                  >
                    {submittingKyc ? (
                      <ActivityIndicator color={COLORS.darkBg} />
                    ) : (
                      <>
                        <Ionicons
                          name="shield-checkmark-outline"
                          size={20}
                          color={COLORS.darkBg}
                        />
                        <Text style={styles.primaryBtnText}>
                          Submit ID for Verification
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
