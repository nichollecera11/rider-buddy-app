import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { mechanicApi } from "../api/mechanic";
import { KycPhotoCard, toLocalImageFile } from "../components/KycPhotoCard";
import { COLORS } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { styles } from "../styles/mechanicApply.styles";
import {
  GOV_ID_OPTIONS,
  GovIdType,
  KycSlotKey,
  LocalImageFile,
  MechanicApplicationDraft,
} from "../types/mechanic";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const STEP_META = [
  { id: 0, shortLabel: "1. OTP", title: "Identity & Phone OTP" },
  { id: 1, shortLabel: "2. Shop", title: "Workshop & Location" },
  { id: 2, shortLabel: "3. KYC", title: "Government ID & Selfie" },
  { id: 3, shortLabel: "4. Review", title: "Credentials & Review" },
];

export default function MechanicApplyScreen() {
  const router = useRouter();
  const { user, capabilities, refreshMe } = useAuth();
  const pagerRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const draftStorageKey = useMemo(
    () => `rb_mechanic_apply_draft_${user?.id ?? "guest"}`,
    [user?.id],
  );

  // Pager & recovery state
  const [currentStep, setCurrentStep] = useState(0);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(0);
  const [initializing, setInitializing] = useState(true);
  const [recoveredNotice, setRecoveredNotice] = useState(false);

  // Existing application (for rejected resubmissions)
  const [existingMechanicId, setExistingMechanicId] = useState<number | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [existingCollections, setExistingCollections] = useState<string[]>([]);

  // Step 1: Identity & Phone OTP
  const [name, setName] = useState(user?.name || "");
  const [contactNumber, setContactNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [phoneVerificationToken, setPhoneVerificationToken] = useState("");
  const [verifiedPhoneNumber, setVerifiedPhoneNumber] = useState("");

  // Step 2: Workshop & Location
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [specialization, setSpecialization] = useState(
    "General Motorcycle Repair",
  );
  const [bio, setBio] = useState("");
  const [yearsExperience, setYearsExperience] = useState("2");
  const [diagnosticFeeBase, setDiagnosticFeeBase] = useState("250");
  const [serviceFeeStartsAt, setServiceFeeStartsAt] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [offersVulcanizing, setOffersVulcanizing] = useState(false);
  const [offersMobileRescue, setOffersMobileRescue] = useState(true);
  const [is247, setIs247] = useState(false);
  const [offersTowing, setOffersTowing] = useState(false);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);

  // Step 3: Government ID & Selfie KYC
  const [govIdType, setGovIdType] = useState<GovIdType | "">("drivers_license");
  const [govIdFront, setGovIdFront] = useState<LocalImageFile | null>(null);
  const [govIdBack, setGovIdBack] = useState<LocalImageFile | null>(null);
  const [selfieWithId, setSelfieWithId] = useState<LocalImageFile | null>(null);
  const [idTypeConfirmed, setIdTypeConfirmed] = useState(false);

  // Step 4: Credentials & Legal Declaration
  const [mechanicCertificate, setMechanicCertificate] =
    useState<LocalImageFile | null>(null);
  const [legalDeclared, setLegalDeclared] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Per-field validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedIdOption = useMemo(
    () =>
      GOV_ID_OPTIONS.find((item) => item.value === govIdType) ??
      GOV_ID_OPTIONS[0],
    [govIdType],
  );

  const goToStep = useCallback((targetStep: number) => {
    setCurrentStep(targetStep);
    pagerRef.current?.scrollTo({
      x: targetStep * SCREEN_WIDTH,
      y: 0,
      animated: true,
    });
  }, []);

  // Persist current form & target camera slot before launching native camera
  const persistDraft = useCallback(
    async (pendingPhotoSlot: KycSlotKey | null = null) => {
      try {
        const draft: MechanicApplicationDraft = {
          step: currentStep,
          pendingPhotoSlot,
          name,
          contactNumber,
          phoneVerificationToken,
          verifiedPhoneNumber,
          shopName,
          address,
          specialization,
          bio,
          yearsExperience,
          diagnosticFeeBase,
          serviceFeeStartsAt,
          emergencyContact,
          offersVulcanizing,
          offersMobileRescue,
          is247,
          offersTowing,
          latitude,
          longitude,
          govIdType,
          idTypeConfirmed,
          govIdFront,
          govIdBack,
          selfieWithId,
          mechanicCertificate,
        };
        await SecureStore.setItemAsync(draftStorageKey, JSON.stringify(draft));
      } catch {
        // Non-blocking fallback if storage quota is constrained
      }
    },
    [
      currentStep,
      name,
      contactNumber,
      phoneVerificationToken,
      verifiedPhoneNumber,
      shopName,
      address,
      specialization,
      bio,
      yearsExperience,
      diagnosticFeeBase,
      serviceFeeStartsAt,
      emergencyContact,
      is247,
      offersTowing,
      latitude,
      longitude,
      govIdType,
      idTypeConfirmed,
      govIdFront,
      govIdBack,
      selfieWithId,
      mechanicCertificate,
      draftStorageKey,
    ],
  );

  const clearDraft = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(draftStorageKey);
    } catch {
      // Ignore cleanup errors
    }
  }, [draftStorageKey]);

  // Hydrate existing profile + recover Android killed-activity camera result
  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        // 1. Check if user already has a pending/approved/rejected profile
        const profile = await mechanicApi.getMyProfile();
        if (mounted && profile) {
          if (profile.verification_status === "approved") {
            router.replace("/(tabs)/profile");
            return;
          }
          setExistingMechanicId(profile.id);
          setRejectionReason(profile.rejection_reason ?? null);
          setExistingCollections(
            (profile.media ?? []).map((m) => m.collection),
          );
          if (profile.name) setName(profile.name);
          if (profile.contact_number) setContactNumber(profile.contact_number);
          if (profile.shop_name) setShopName(profile.shop_name);
          if (profile.address) setAddress(profile.address);
          if (profile.specialization) setSpecialization(profile.specialization);
          if (profile.bio) setBio(profile.bio);
          if (profile.years_experience != null) {
            setYearsExperience(String(profile.years_experience));
          }
          if (profile.diagnostic_fee_base != null) {
            setDiagnosticFeeBase(String(profile.diagnostic_fee_base));
          }
          if (profile.service_fee_starts_at != null) {
            setServiceFeeStartsAt(String(profile.service_fee_starts_at));
          }
          if (profile.emergency_contact) {
            setEmergencyContact(profile.emergency_contact);
          }
          setOffersVulcanizing(Boolean(profile.offers_vulcanizing));
          setOffersMobileRescue(
            profile.offers_mobile_rescue === undefined ||
              profile.offers_mobile_rescue === null
              ? true
              : Boolean(profile.offers_mobile_rescue),
          );
          setIs247(Boolean(profile.is_24_7));
          setOffersTowing(Boolean(profile.offers_towing));
          if (profile.latitude != null) setLatitude(Number(profile.latitude));
          if (profile.longitude != null)
            setLongitude(Number(profile.longitude));
          if (profile.gov_id_type) setGovIdType(profile.gov_id_type);
        }

        // 2. Recover saved draft + any pending Android camera result
        const rawDraft = await SecureStore.getItemAsync(draftStorageKey);
        const pendingCamera =
          Platform.OS === "android"
            ? await ImagePicker.getPendingResultAsync()
            : null;

        if (mounted && rawDraft) {
          const parsed: MechanicApplicationDraft = JSON.parse(rawDraft);
          setName(parsed.name || user?.name || "");
          setContactNumber(parsed.contactNumber || "");
          setPhoneVerificationToken(parsed.phoneVerificationToken || "");
          setVerifiedPhoneNumber(parsed.verifiedPhoneNumber || "");
          setShopName(parsed.shopName || "");
          setAddress(parsed.address || "");
          setSpecialization(
            parsed.specialization || "General Motorcycle Repair",
          );
          setBio(parsed.bio || "");
          setYearsExperience(parsed.yearsExperience || "2");
          setDiagnosticFeeBase(parsed.diagnosticFeeBase || "250");
          setServiceFeeStartsAt(parsed.serviceFeeStartsAt || "");
          setEmergencyContact(parsed.emergencyContact || "");
          setOffersVulcanizing(Boolean(parsed.offersVulcanizing));
          setOffersMobileRescue(
            parsed.offersMobileRescue === undefined ||
              parsed.offersMobileRescue === null
              ? true
              : Boolean(parsed.offersMobileRescue),
          );
          setIs247(Boolean(parsed.is247));
          setOffersTowing(Boolean(parsed.offersTowing));
          setLatitude(parsed.latitude ?? null);
          setLongitude(parsed.longitude ?? null);
          setGovIdType(parsed.govIdType || "national_id");
          setIdTypeConfirmed(Boolean(parsed.idTypeConfirmed));

          let nextFront = parsed.govIdFront ?? null;
          let nextBack = parsed.govIdBack ?? null;
          let nextSelfie = parsed.selfieWithId ?? null;
          let nextCert = parsed.mechanicCertificate ?? null;

          // Attach photo recovered from Android camera Activity restart
          if (
            pendingCamera &&
            "canceled" in pendingCamera &&
            !pendingCamera.canceled &&
            pendingCamera.assets?.[0] &&
            parsed.pendingPhotoSlot
          ) {
            const recoveredFile = toLocalImageFile(
              pendingCamera.assets[0],
              parsed.pendingPhotoSlot,
            );
            if (parsed.pendingPhotoSlot === "gov_id_front")
              nextFront = recoveredFile;
            if (parsed.pendingPhotoSlot === "gov_id_back")
              nextBack = recoveredFile;
            if (parsed.pendingPhotoSlot === "selfie_with_id")
              nextSelfie = recoveredFile;
            if (parsed.pendingPhotoSlot === "mechanic_certificate") {
              nextCert = recoveredFile;
            }
            setRecoveredNotice(true);
          }

          setGovIdFront(nextFront);
          setGovIdBack(nextBack);
          setSelfieWithId(nextSelfie);
          setMechanicCertificate(nextCert);

          const targetStep = Math.min(Math.max(parsed.step || 0, 0), 3);
          setMaxUnlockedStep(targetStep);
          setTimeout(() => goToStep(targetStep), 60);
        }
      } finally {
        if (mounted) setInitializing(false);
      }
    };

    bootstrap();
    return () => {
      mounted = false;
    };
  }, [draftStorageKey, goToStep, router, user?.name]);

  // Auto-save draft whenever key progress changes
  useEffect(() => {
    if (!initializing) {
      persistDraft(null);
    }
  }, [
    initializing,
    currentStep,
    phoneVerificationToken,
    latitude,
    longitude,
    govIdType,
    govIdFront,
    govIdBack,
    selfieWithId,
    mechanicCertificate,
    idTypeConfirmed,
    persistDraft,
  ]);

  const handleSendOtp = async () => {
    const cleaned = contactNumber.trim();
    if (!cleaned || cleaned.length < 10) {
      setErrors((prev) => ({
        ...prev,
        contactNumber:
          "Enter a valid Philippine mobile number (e.g. 09171234567).",
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, contactNumber: "" }));
    setSendingOtp(true);
    try {
      const res = await mechanicApi.sendApplicationOtp(cleaned);
      setOtpSent(true);
      if (res.debug_otp) {
        setOtpCode(res.debug_otp);
      }
      Alert.alert(
        "Verification Code Sent",
        res.debug_otp
          ? `Dev mode OTP auto-filled: ${res.debug_otp}`
          : "OTP sent to your mobile number.",
      );
    } catch (e: any) {
      Alert.alert(
        "OTP Failed",
        e?.response?.data?.message || "Unable to send verification code.",
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.trim().length !== 6) {
      setErrors((prev) => ({
        ...prev,
        otpCode: "Enter the 6-digit OTP code.",
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, otpCode: "" }));
    setVerifyingOtp(true);
    try {
      const res = await mechanicApi.verifyApplicationOtp(
        contactNumber.trim(),
        otpCode.trim(),
      );
      setPhoneVerificationToken(res.phone_verification_token);
      setVerifiedPhoneNumber(res.contact_number);
    } catch (e: any) {
      Alert.alert(
        "Invalid OTP",
        e?.response?.data?.message || "The OTP code is invalid or expired.",
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handlePinGps = async () => {
    setLocatingGps(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location Permission Required",
          "Enable location access so nearby riders can find your workshop.",
        );
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLatitude(Number(pos.coords.latitude.toFixed(6)));
      setLongitude(Number(pos.coords.longitude.toFixed(6)));
      setErrors((prev) => ({ ...prev, location: "" }));
    } catch {
      Alert.alert(
        "GPS Unavailable",
        "Could not fetch current GPS coordinates.",
      );
    } finally {
      setLocatingGps(false);
    }
  };

  // Strict per-page validator: blocks moving forward if anything required is missing
  const validateStep = (stepIndex: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (stepIndex === 0) {
      if (!name.trim()) {
        nextErrors.name = "Full legal name is required.";
      }
      if (!contactNumber.trim()) {
        nextErrors.contactNumber = "Contact number is required.";
      }
      const isPhoneVerified =
        Boolean(phoneVerificationToken) &&
        verifiedPhoneNumber === contactNumber.trim();
      if (!isPhoneVerified) {
        nextErrors.otpCode =
          "You must verify your mobile number via OTP before proceeding.";
      }
    }

    if (stepIndex === 1) {
      if (!shopName.trim()) {
        nextErrors.shopName = "Shop or service name is required.";
      }
      if (!address.trim()) {
        nextErrors.address = "Complete shop/service address is required.";
      }
      if (latitude === null || longitude === null) {
        nextErrors.location =
          "Pin your workshop GPS location before moving to ID verification.";
      }
      const exp = Number(yearsExperience);
      if (Number.isNaN(exp) || exp < 0) {
        nextErrors.yearsExperience = "Enter valid years of experience.";
      }
      const fee = Number(diagnosticFeeBase);
      if (Number.isNaN(fee) || fee < 0) {
        nextErrors.diagnosticFeeBase = "Enter a valid base diagnostic fee.";
      }
    }

    if (stepIndex === 2) {
      const hasFront =
        Boolean(govIdFront) || existingCollections.includes("gov_id_front");
      const hasBack =
        Boolean(govIdBack) || existingCollections.includes("gov_id_back");
      const hasSelfie =
        Boolean(selfieWithId) || existingCollections.includes("selfie_with_id");

      if (!hasFront) {
        nextErrors.govIdFront = `Capture the FRONT of your ${selectedIdOption.label}.`;
      }
      if (!hasBack) {
        nextErrors.govIdBack = `Capture the BACK of your ${selectedIdOption.label}.`;
      }
      if (!hasSelfie) {
        nextErrors.selfieWithId =
          "Capture a live selfie holding your selected ID next to your face.";
      }

      // Prevent reusing identical image URIs across KYC slots
      const uris = [govIdFront?.uri, govIdBack?.uri, selfieWithId?.uri].filter(
        Boolean,
      ) as string[];
      if (new Set(uris).size !== uris.length) {
        nextErrors.idConfirm =
          "Duplicate photos detected. Each KYC slot must be a distinct live capture.";
      }

      if (!idTypeConfirmed) {
        nextErrors.idConfirm = `Confirm that your captured photos show your ${selectedIdOption.label} (not a different ID).`;
      }
    }

    if (stepIndex === 3) {
      if (!legalDeclared) {
        nextErrors.legalDeclared =
          "Please confirm that all submitted documents are authentic.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextPress = () => {
    if (!validateStep(currentStep)) {
      Alert.alert(
        "Complete Required Step",
        "Please finish all required fields and verifications on this page before proceeding.",
      );
      return;
    }

    const nextStep = currentStep + 1;
    setMaxUnlockedStep((prev) => Math.max(prev, nextStep));
    goToStep(nextStep);
  };

  const handleStepHeaderTap = (targetStep: number) => {
    if (targetStep === currentStep) return;

    // Allow jumping backward freely, but require validation to advance
    if (targetStep < currentStep) {
      goToStep(targetStep);
      return;
    }

    if (targetStep <= maxUnlockedStep && validateStep(currentStep)) {
      goToStep(targetStep);
    } else {
      Alert.alert(
        "Step Locked",
        "Complete the current verification step first before moving forward.",
      );
    }
  };

  const handleSubmitApplication = async () => {
    // Re-verify all 4 steps before sending multipart payload
    for (let s = 0; s <= 3; s += 1) {
      if (!validateStep(s)) {
        goToStep(s);
        Alert.alert(
          "Incomplete Step",
          `Please complete Step ${s + 1} before submitting your application.`,
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("contact_number", contactNumber.trim());
      formData.append("phone_verification_token", phoneVerificationToken);
      formData.append("shop_name", shopName.trim());
      formData.append("address", address.trim());
      formData.append("specialization", specialization.trim());
      if (bio.trim()) formData.append("bio", bio.trim());
      formData.append("years_experience", String(Number(yearsExperience) || 0));
      formData.append(
        "diagnostic_fee_base",
        String(Number(diagnosticFeeBase) || 0),
      );
      if (serviceFeeStartsAt.trim()) {
        formData.append(
          "service_fee_starts_at",
          String(Number(serviceFeeStartsAt) || 0),
        );
      }
      if (emergencyContact.trim()) {
        formData.append("emergency_contact", emergencyContact.trim());
      }
      formData.append("offers_vulcanizing", offersVulcanizing ? "1" : "0");
      formData.append("offers_mobile_rescue", offersMobileRescue ? "1" : "0");
      formData.append("is_24_7", is247 ? "1" : "0");
      formData.append("offers_towing", offersTowing ? "1" : "0");
      if (latitude !== null) formData.append("latitude", String(latitude));
      if (longitude !== null) formData.append("longitude", String(longitude));
      formData.append("gov_id_type", govIdType);

      if (govIdFront) formData.append("gov_id_front", govIdFront as any);
      if (govIdBack) formData.append("gov_id_back", govIdBack as any);
      if (selfieWithId) formData.append("selfie_with_id", selfieWithId as any);
      if (mechanicCertificate) {
        formData.append("mechanic_certificate", mechanicCertificate as any);
      }

      if (
        existingMechanicId &&
        capabilities.mechanic_verification_status === "rejected"
      ) {
        await mechanicApi.resubmitApplication(existingMechanicId, formData);
      } else {
        await mechanicApi.applyAsMechanic(formData);
      }

      await clearDraft();
      await refreshMe();

      Alert.alert(
        "Application Submitted",
        "Your KYC documents are now under admin review. We'll notify you once verified.",
        [{ text: "Done", onPress: () => router.replace("/(tabs)/profile") }],
      );
    } catch (e: any) {
      const serverErrors = e?.response?.data?.errors;
      const firstError = serverErrors
        ? Object.values(serverErrors).flat()[0]
        : null;
      Alert.alert(
        "Submission Failed",
        String(
          firstError ||
            e?.response?.data?.message ||
            "Please review your documents and try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (initializing) {
    return (
      <SafeAreaView style={styles.centeredLoader}>
        <ActivityIndicator size="large" color={COLORS.accentPurple} />
        <Text style={styles.loaderText}>Preparing verification...</Text>
      </SafeAreaView>
    );
  }

  const isPhoneVerified =
    Boolean(phoneVerificationToken) &&
    verifiedPhoneNumber === contactNumber.trim();

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backCircle}
          onPress={() =>
            currentStep > 0 ? goToStep(currentStep - 1) : router.back()
          }
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>

        <View style={styles.headerTextGroup}>
          <Text style={styles.headerEyebrow}>MECHANIC KYC VERIFICATION</Text>
          <Text style={styles.headerTitle}>{STEP_META[currentStep].title}</Text>
        </View>

        <View style={styles.stepCounterPill}>
          <Text style={styles.stepCounterText}>Step {currentStep + 1} / 4</Text>
        </View>
      </View>

      {/* Locked Step Indicator */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepperRow}>
          {STEP_META.map((step) => {
            const isActive = step.id === currentStep;
            const isCompleted = step.id < currentStep;
            const isLocked = step.id > maxUnlockedStep;

            return (
              <TouchableOpacity
                key={step.id}
                onPress={() => handleStepHeaderTap(step.id)}
                activeOpacity={0.8}
                style={[
                  styles.stepPill,
                  isActive && styles.stepPillActive,
                  isCompleted && styles.stepPillCompleted,
                  isLocked && styles.stepPillLocked,
                ]}
              >
                <Ionicons
                  name={
                    isCompleted
                      ? "checkmark-circle"
                      : isLocked
                        ? "lock-closed"
                        : "ellipse"
                  }
                  size={12}
                  color={
                    isActive
                      ? COLORS.primary
                      : isCompleted
                        ? COLORS.success
                        : COLORS.textMuted
                  }
                />
                <Text
                  style={[
                    styles.stepPillText,
                    isActive && styles.stepPillTextActive,
                    isCompleted && styles.stepPillTextCompleted,
                  ]}
                  numberOfLines={1}
                >
                  {step.shortLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 4-Page Horizontal Pager (Manual swipe disabled so validation gates apply) */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={pagerRef}
          horizontal
          pagingEnabled
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
          style={styles.pagerScroll}
        >
          {/* ================= PAGE 1: IDENTITY & PHONE OTP ================= */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
            contentContainerStyle={styles.pageScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {rejectionReason ? (
              <View style={styles.rejectionBanner}>
                <Ionicons name="alert-circle" size={20} color={COLORS.danger} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rejectionTitle}>
                    Previous Application Returned
                  </Text>
                  <Text style={styles.rejectionBody}>{rejectionReason}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Step 1: Mobile Verification
              </Text>
              <Text style={styles.sectionSubtitle}>
                Verify your active Philippine mobile number via SMS OTP. You
                cannot proceed to shop setup until your number is verified.
              </Text>

              <Text style={styles.label}>
                Full Legal Name (As shown on ID) *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  Boolean(errors.name) && styles.inputError,
                ]}
                placeholder="Juan Dela Cruz"
                placeholderTextColor={COLORS.textMuted}
                value={name}
                onChangeText={setName}
              />
              {errors.name ? (
                <Text style={styles.inlineErrorText}>{errors.name}</Text>
              ) : null}

              <Text style={styles.label}>Mobile Number *</Text>
              <View style={styles.otpRow}>
                <TextInput
                  style={[
                    styles.input,
                    { flex: 1 },
                    Boolean(errors.contactNumber) && styles.inputError,
                  ]}
                  placeholder="09171234567"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={contactNumber}
                  onChangeText={(val) => {
                    setContactNumber(val);
                    if (val.trim() !== verifiedPhoneNumber) {
                      setPhoneVerificationToken("");
                    }
                  }}
                />
                <TouchableOpacity
                  style={styles.otpActionBtn}
                  onPress={handleSendOtp}
                  disabled={sendingOtp}
                >
                  {sendingOtp ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <Text style={styles.otpActionBtnText}>
                      {otpSent ? "Resend" : "Send OTP"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
              {errors.contactNumber ? (
                <Text style={styles.inlineErrorText}>
                  {errors.contactNumber}
                </Text>
              ) : null}

              {otpSent && !isPhoneVerified && (
                <>
                  <Text style={styles.label}>6-Digit OTP Code *</Text>
                  <View style={styles.otpRow}>
                    <TextInput
                      style={[
                        styles.input,
                        { flex: 1 },
                        Boolean(errors.otpCode) && styles.inputError,
                      ]}
                      placeholder="123456"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otpCode}
                      onChangeText={setOtpCode}
                    />
                    <TouchableOpacity
                      style={styles.otpActionBtn}
                      onPress={handleVerifyOtp}
                      disabled={verifyingOtp}
                    >
                      {verifyingOtp ? (
                        <ActivityIndicator
                          size="small"
                          color={COLORS.primary}
                        />
                      ) : (
                        <Text style={styles.otpActionBtnText}>Verify</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {isPhoneVerified ? (
                <View style={styles.verifiedPill}>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={COLORS.success}
                  />
                  <Text style={styles.verifiedPillText}>
                    Verified: {verifiedPhoneNumber}
                  </Text>
                </View>
              ) : null}

              {errors.otpCode ? (
                <Text style={styles.inlineErrorText}>{errors.otpCode}</Text>
              ) : null}
            </View>
          </ScrollView>

          {/* ================= PAGE 2: WORKSHOP & LOCATION ================= */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
            contentContainerStyle={styles.pageScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Step 2: Shop & Service Info
              </Text>
              <Text style={styles.sectionSubtitle}>
                Provide your garage details and pin your exact GPS location so
                nearby riders can request roadside help.
              </Text>

              <Text style={styles.label}>Shop / Garage Name *</Text>
              <TextInput
                style={[
                  styles.input,
                  Boolean(errors.shopName) && styles.inputError,
                ]}
                placeholder="e.g., CDO MotoFix Garage"
                placeholderTextColor={COLORS.textMuted}
                value={shopName}
                onChangeText={setShopName}
              />
              {errors.shopName ? (
                <Text style={styles.inlineErrorText}>{errors.shopName}</Text>
              ) : null}

              <Text style={styles.label}>
                Complete Street / Barangay Address *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  Boolean(errors.address) && styles.inputError,
                ]}
                placeholder="Carmen, Cagayan de Oro City"
                placeholderTextColor={COLORS.textMuted}
                value={address}
                onChangeText={setAddress}
              />
              {errors.address ? (
                <Text style={styles.inlineErrorText}>{errors.address}</Text>
              ) : null}

              <TouchableOpacity
                style={[
                  styles.gpsBtn,
                  latitude !== null &&
                    longitude !== null &&
                    styles.gpsBtnPinned,
                ]}
                onPress={handlePinGps}
                disabled={locatingGps}
              >
                {locatingGps ? (
                  <ActivityIndicator size="small" color={COLORS.accentPurple} />
                ) : (
                  <>
                    <Ionicons
                      name={latitude !== null ? "location" : "locate-outline"}
                      size={18}
                      color={
                        latitude !== null ? COLORS.success : COLORS.accentPurple
                      }
                    />
                    <Text
                      style={[
                        styles.gpsBtnText,
                        latitude !== null && styles.gpsBtnTextPinned,
                      ]}
                    >
                      {latitude !== null && longitude !== null
                        ? `GPS Pinned (${latitude}, ${longitude})`
                        : "Pin Workshop GPS Location *"}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              {errors.location ? (
                <Text style={styles.inlineErrorText}>{errors.location}</Text>
              ) : null}

              <View style={styles.rowTwoCol}>
                <View style={styles.colHalf}>
                  <Text style={styles.label}>Years Experience *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      Boolean(errors.yearsExperience) && styles.inputError,
                    ]}
                    keyboardType="number-pad"
                    value={yearsExperience}
                    onChangeText={setYearsExperience}
                  />
                </View>
                <View style={styles.colHalf}>
                  <Text style={styles.label}>Diagnostic Fee (₱) *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      Boolean(errors.diagnosticFeeBase) && styles.inputError,
                    ]}
                    keyboardType="numeric"
                    value={diagnosticFeeBase}
                    onChangeText={setDiagnosticFeeBase}
                  />
                </View>
              </View>

              <Text style={styles.label}>Primary Specialization</Text>
              <TextInput
                style={styles.input}
                placeholder="EFI Tuning, Engine Overhaul, Electrical"
                placeholderTextColor={COLORS.textMuted}
                value={specialization}
                onChangeText={setSpecialization}
              />

              <Text style={styles.label}>Short Bio / Experience Summary</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                multiline
                placeholder="Tell riders about your motorcycle repair background..."
                placeholderTextColor={COLORS.textMuted}
                value={bio}
                onChangeText={setBio}
              />

              <View style={styles.toggleRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.toggleLabel}>Roadside Mobile Rescue</Text>
                  <Text style={styles.toggleHint}>
                    {offersMobileRescue
                      ? "Accepts live in-app SOS dispatch to stranded riders"
                      : "Walk-In Shop Only — still pinned on the map for Directions"}
                  </Text>
                </View>
                <Switch
                  value={offersMobileRescue}
                  onValueChange={setOffersMobileRescue}
                  trackColor={{ false: "#D4CED8", true: COLORS.accentPurple }}
                  thumbColor={COLORS.primary}
                />
              </View>
              <View style={styles.toggleRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.toggleLabel}>24/7 Emergency Support</Text>
                  <Text style={styles.toggleHint}>
                    Available for late-night roadside breakdowns
                  </Text>
                </View>
                <Switch
                  value={is247}
                  onValueChange={setIs247}
                  trackColor={{ false: "#D4CED8", true: COLORS.accentPurple }}
                  thumbColor={COLORS.primary}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.toggleLabel}>Offers Towing Service</Text>
                  <Text style={styles.toggleHint}>
                    Can transport immobilized motorcycles
                  </Text>
                </View>
                <Switch
                  value={offersTowing}
                  onValueChange={setOffersTowing}
                  trackColor={{ false: "#D4CED8", true: COLORS.accentPurple }}
                  thumbColor={COLORS.primary}
                />
              </View>
            </View>
          </ScrollView>

          {/* ================= PAGE 3: GOVERNMENT ID & SELFIE KYC ================= */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
            contentContainerStyle={styles.pageScrollContent}
          >
            {recoveredNotice ? (
              <View style={styles.recoveryBanner}>
                <Ionicons
                  name="checkmark-done-circle"
                  size={18}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.recoveryBannerText}>
                  Your captured photo and verification draft were safely
                  restored.
                </Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Step 3: Select Government ID Type
              </Text>
              <Text style={styles.sectionSubtitle}>
                Choose the exact physical ID in your hand right now. Uploading a
                different ID type will result in automatic rejection.
              </Text>

              <View style={styles.idChipGrid}>
                {GOV_ID_OPTIONS.map((option) => {
                  const active = option.value === govIdType;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      onPress={() => {
                        if (option.value !== govIdType) {
                          setGovIdType(option.value);
                          setIdTypeConfirmed(false);
                        }
                      }}
                      style={[styles.idChip, active && styles.idChipActive]}
                    >
                      <Text
                        style={[
                          styles.idChipText,
                          active && styles.idChipTextActive,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* ID-specific security checklist */}
              <View style={styles.securityBox}>
                <View style={styles.securityBoxHeader}>
                  <Ionicons
                    name="shield-checkmark"
                    size={16}
                    color={COLORS.accentPurple}
                  />
                  <Text style={styles.securityBoxTitle}>
                    {selectedIdOption.label} Security Checkpoints
                  </Text>
                </View>
                {selectedIdOption.checkpoints.map((point) => (
                  <Text key={point} style={styles.securityBullet}>
                    • {point}
                  </Text>
                ))}
              </View>
            </View>

            <KycPhotoCard
              slotKey="gov_id_front"
              title={`${selectedIdOption.label} — Front`}
              hint={selectedIdOption.frontCue}
              required
              cameraOnly
              existingUploaded={existingCollections.includes("gov_id_front")}
              errorMessage={errors.govIdFront}
              file={govIdFront}
              onBeforeLaunchCamera={persistDraft}
              onChange={(file) => {
                setGovIdFront(file);
                setErrors((prev) => ({ ...prev, govIdFront: "" }));
              }}
            />

            <KycPhotoCard
              slotKey="gov_id_back"
              title={`${selectedIdOption.label} — Back`}
              hint={selectedIdOption.backCue}
              required
              cameraOnly
              existingUploaded={existingCollections.includes("gov_id_back")}
              errorMessage={errors.govIdBack}
              file={govIdBack}
              onBeforeLaunchCamera={persistDraft}
              onChange={(file) => {
                setGovIdBack(file);
                setErrors((prev) => ({ ...prev, govIdBack: "" }));
              }}
            />

            <KycPhotoCard
              slotKey="selfie_with_id"
              title="Live Selfie Holding Your Selected ID"
              hint={`Hold your physical ${selectedIdOption.label} next to your face in a well-lit area. Both your face and ID details must be clearly visible.`}
              required
              cameraOnly
              useFrontCamera
              existingUploaded={existingCollections.includes("selfie_with_id")}
              errorMessage={errors.selfieWithId}
              file={selfieWithId}
              onBeforeLaunchCamera={persistDraft}
              onChange={(file) => {
                setSelfieWithId(file);
                setErrors((prev) => ({ ...prev, selfieWithId: "" }));
              }}
            />

            {/* Mandatory ID Type Match Attestation */}
            <TouchableOpacity
              style={[
                styles.checkboxRow,
                Boolean(errors.idConfirm) && styles.checkboxRowError,
              ]}
              activeOpacity={0.85}
              onPress={() => {
                setIdTypeConfirmed((prev) => !prev);
                setErrors((prev) => ({ ...prev, idConfirm: "" }));
              }}
            >
              <Ionicons
                name={idTypeConfirmed ? "checkbox" : "square-outline"}
                size={22}
                color={idTypeConfirmed ? COLORS.accentPurple : COLORS.textMuted}
              />
              <Text style={styles.checkboxText}>
                I confirm that the live photos above are my genuine{" "}
                {selectedIdOption.label} and match the ID type I selected.
              </Text>
            </TouchableOpacity>
            {errors.idConfirm ? (
              <Text style={[styles.inlineErrorText, { marginBottom: 12 }]}>
                {errors.idConfirm}
              </Text>
            ) : null}
          </ScrollView>

          {/* ================= PAGE 4: CREDENTIALS & REVIEW ================= */}
          <ScrollView
            style={{ width: SCREEN_WIDTH }}
            contentContainerStyle={styles.pageScrollContent}
          >
            <KycPhotoCard
              slotKey="mechanic_certificate"
              title="TESDA / Mechanic Trade Certificate"
              hint="Optional: Upload or capture your TESDA NC II or automotive/motorcycle training certificate to earn a Verified Specialist badge."
              required={false}
              cameraOnly={false}
              existingUploaded={existingCollections.includes(
                "mechanic_certificate",
              )}
              file={mechanicCertificate}
              onBeforeLaunchCamera={persistDraft}
              onChange={setMechanicCertificate}
            />

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Step 4: Final Review</Text>
              <Text style={styles.sectionSubtitle}>
                Verify your details below before submitting to the Rider Buddy
                verification team.
              </Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Applicant Name</Text>
                <Text style={styles.summaryVal}>{name}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Verified Mobile</Text>
                <Text style={styles.summaryVal}>{verifiedPhoneNumber}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Workshop</Text>
                <Text style={styles.summaryVal}>{shopName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Address</Text>
                <Text style={styles.summaryVal}>{address}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>ID Type Submitted</Text>
                <Text style={styles.summaryVal}>{selectedIdOption.label}</Text>
              </View>
              <View style={[styles.summaryRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.summaryKey}>KYC Documents</Text>
                <Text style={styles.summaryVal}>
                  Front ID, Back ID, Live Selfie
                  {mechanicCertificate ? " + Certificate" : ""}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.checkboxRow,
                Boolean(errors.legalDeclared) && styles.checkboxRowError,
              ]}
              activeOpacity={0.85}
              onPress={() => {
                setLegalDeclared((prev) => !prev);
                setErrors((prev) => ({ ...prev, legalDeclared: "" }));
              }}
            >
              <Ionicons
                name={legalDeclared ? "checkbox" : "square-outline"}
                size={22}
                color={legalDeclared ? COLORS.accentPurple : COLORS.textMuted}
              />
              <Text style={styles.checkboxText}>
                I certify that all information and government ID photos
                submitted are true, unaltered, and belong to me. Submitting
                falsified IDs results in permanent account suspension.
              </Text>
            </TouchableOpacity>
            {errors.legalDeclared ? (
              <Text style={styles.inlineErrorText}>{errors.legalDeclared}</Text>
            ) : null}
          </ScrollView>
        </ScrollView>

        {/* Sticky Bottom Navigation Bar */}
        <View style={styles.bottomBar}>
          {currentStep > 0 && (
            <TouchableOpacity
              style={styles.prevBtn}
              onPress={() => goToStep(currentStep - 1)}
              disabled={submitting}
            >
              <Text style={styles.prevBtnText}>Back</Text>
            </TouchableOpacity>
          )}

          {currentStep < 3 ? (
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={handleNextPress}
              activeOpacity={0.85}
            >
              <Text style={styles.nextBtnText}>Continue</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.darkBg} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.nextBtn, submitting && styles.nextBtnDisabled]}
              onPress={handleSubmitApplication}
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
                  <Text style={styles.nextBtnText}>
                    Submit for Verification
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
