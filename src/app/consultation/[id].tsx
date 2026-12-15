import { Ionicons } from "@expo/vector-icons";
import * as ScreenCapture from "expo-screen-capture";
import ConsultationReviewCard from "../../components/ConsultationReviewCard";
import type { Review } from "../../types/review";

import { useQueryClient } from "@tanstack/react-query";
import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { openConsultationConversation } from "../../api/chat";
import { consultationApi } from "../../api/consultation";
import QrScannerModal from "../../components/QrScannerModal";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { styles } from "../../styles/consultationDetail.styles";
import type {
  ConsultationDetail,
  DiagnosticSeverity,
  DiagnosticStatus,
  PendingQrScan,
} from "../../types/consultation";

const STEPS = [
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
] as const;

const SEVERITY_OPTIONS: DiagnosticSeverity[] = ["minor", "moderate", "urgent"];

const getBrandName = (
  brand: NonNullable<ConsultationDetail["motorcycle"]>["brand"],
): string => {
  if (!brand) return "";
  return typeof brand === "string" ? brand : (brand.name ?? "");
};

const formatPeso = (value: string | number | null | undefined): string => {
  const num = Number(value);
  if (
    !Number.isFinite(num) ||
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Fee TBD";
  }
  return `₱${num.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const statusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case "ongoing":
      return COLORS.success;
    case "pending":
      return COLORS.warning;
    case "accepted":
      return COLORS.accentPurple;
    case "completed":
      return COLORS.success;
    case "cancelled":
      return COLORS.danger;
    default:
      return COLORS.textMuted;
  }
};

const severityColor = (severity: DiagnosticSeverity): string => {
  switch (severity) {
    case "urgent":
      return COLORS.danger;
    case "moderate":
      return COLORS.warning;
    default:
      return COLORS.success;
  }
};
const getRemainingSeconds = (
  isoTimestamp?: string | null,
  fallbackSeconds = 120,
): number => {
  if (!isoTimestamp) return fallbackSeconds;
  const parsed = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsed)) return fallbackSeconds;
  const diff = Math.ceil((parsed - Date.now()) / 1000);
  // Fall back to standard window if phone/PC clocks are slightly skewed
  if (diff <= 0 || diff > fallbackSeconds + 5) return fallbackSeconds;
  return diff;
};

export default function ConsultationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, mechanicProfile, activeMode } = useAuth();
  const { conversations, refreshInbox } = useChat();
  const [openingChat, setOpeningChat] = useState(false);

  const consultationThread = conversations.find(
    (c) => c.type === "consultation" && c.consultation_id === consultation?.id,
  );
  const chatUnreadCount = consultationThread?.unread_count ?? 0;

  const handleOpenChat = async () => {
    if (!consultation || openingChat) return;
    try {
      setOpeningChat(true);
      const convo = await openConsultationConversation(consultation.id);
      void refreshInbox();
      router.push(`/chat/${convo.id}` as any);
    } catch (err: any) {
      Alert.alert(
        "Chat Unavailable",
        err?.response?.data?.message ||
          "Could not open chat for this consultation right now.",
      );
    } finally {
      setOpeningChat(false);
    }
  };

  const [consultation, setConsultation] = useState<ConsultationDetail | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Shared / Action states
  const [updating, setUpdating] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");

  // Rider QR state
  const [qrToken, setQrToken] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [qrExpiresIn, setQrExpiresIn] = useState(0);
  const [pendingQrScan, setPendingQrScan] = useState<PendingQrScan | null>(
    null,
  );
  const [confirmExpiresIn, setConfirmExpiresIn] = useState(0);

  // Mechanic QR Scanner state
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanningQr, setScanningQr] = useState(false);
  const [mechanicPendingScan, setMechanicPendingScan] = useState<{
    challengeId: number;
    expiresAt?: string | null;
  } | null>(null);
  const [mechanicWaitSeconds, setMechanicWaitSeconds] = useState(0);
  const awaitingRiderConfirmation = mechanicPendingScan !== null;

  // Diagnostic Report form state
  const [findings, setFindings] = useState("");
  const [recommendedRepairs, setRecommendedRepairs] = useState("");
  const [severity, setSeverity] = useState<DiagnosticSeverity>("moderate");
  const [savingReport, setSavingReport] = useState(false);
  const [hydratedReportId, setHydratedReportId] = useState<number | null>(null);

  // Maintenance Log form state
  const [showLogForm, setShowLogForm] = useState(false);
  const [serviceType, setServiceType] = useState("");
  const [logDescription, setLogDescription] = useState("");
  const [odometerReading, setOdometerReading] = useState("");
  const [hydratedOdometerId, setHydratedOdometerId] = useState<number | null>(
    null,
  );
  const [serviceCost, setServiceCost] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  // Complete Job state
  const [completing, setCompleting] = useState(false);

  // Dual-mode safe role checks (never rely on user.role === "mechanic")
  const isRider = Boolean(
    consultation && user && consultation.user_id === user.id,
  );
  const isAssignedMechanic = Boolean(
    consultation &&
    mechanicProfile &&
    consultation.mechanic_id === mechanicProfile.id,
  );

  const diagnosticReport = consultation?.diagnostic_report ?? null;
  const maintenanceLogs = consultation?.maintenance_logs ?? [];
  const hasVerifiedLog = maintenanceLogs.length > 0;
  const canCancelConsultation = Boolean(
    isRider &&
    consultation &&
    (consultation.status === "pending" ||
      consultation.status === "accepted" ||
      (consultation.status === "ongoing" && !hasVerifiedLog)),
  );

  const isCancelLockedByWork = Boolean(
    isRider && consultation?.status === "ongoing" && hasVerifiedLog,
  );

  const syncDashboardCaches = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["mechanic-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["mechanic-consultations"] }),
    ]);
  }, [queryClient]);

  const handleReviewSaved = useCallback(
    (savedReview: Review) => {
      setConsultation((prev) =>
        prev ? { ...prev, review: savedReview } : prev,
      );
      void queryClient.invalidateQueries({ queryKey: ["mechanics"] });
    },
    [queryClient],
  );

  const fetchConsultation = useCallback(async () => {
    if (!id) throw new Error("Missing consultation ID");
    return consultationApi.getById(id);
  }, [id]);

  // Hydrate draft diagnostic report fields once when loaded
  useEffect(() => {
    if (
      diagnosticReport &&
      diagnosticReport.status === "draft" &&
      hydratedReportId !== diagnosticReport.id
    ) {
      setFindings(diagnosticReport.findings ?? "");
      setRecommendedRepairs(diagnosticReport.recommended_repairs ?? "");
      setSeverity(diagnosticReport.severity ?? "moderate");
      setHydratedReportId(diagnosticReport.id);
    }
  }, [diagnosticReport, hydratedReportId]);

  // Pre-fill odometer from bike once per consultation
  useEffect(() => {
    const bikeOdo = consultation?.motorcycle?.current_odometer;
    if (
      consultation &&
      bikeOdo != null &&
      hydratedOdometerId !== consultation.id
    ) {
      setOdometerReading(String(bikeOdo));
      setHydratedOdometerId(consultation.id);
    }
  }, [
    consultation?.id,
    consultation?.motorcycle?.current_odometer,
    hydratedOdometerId,
  ]);

  // Reset waiting banner once job flips to ongoing
  useEffect(() => {
    if (consultation?.status && consultation.status !== "accepted") {
      setMechanicPendingScan(null);
    }
  }, [consultation?.status]);

  // Initial load
  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchConsultation();
        if (active) setConsultation(data);
      } catch {
        if (active) {
          setError("Couldn't load this consultation. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) void load();
    return () => {
      active = false;
    };
  }, [fetchConsultation, id]);

  // Live polling while screen is focused
  useFocusEffect(
    useCallback(() => {
      let active = true;
      let inFlight = false;
      let stopped = false;
      let interval: ReturnType<typeof setInterval> | undefined;

      async function poll() {
        if (!active || inFlight || stopped || !id) return;
        inFlight = true;
        try {
          const data = await fetchConsultation();
          if (!active) return;
          setConsultation(data);
          if (data.status === "completed" || data.status === "cancelled") {
            stopped = true;
            if (interval) clearInterval(interval);
          }
        } catch (err: any) {
          if (err?.response?.status === 404) {
            stopped = true;
            if (interval) clearInterval(interval);
            if (active) {
              setConsultation(null);
              setError("This consultation is no longer available.");
            }
          }
        } finally {
          inFlight = false;
        }
      }

      void poll();
      interval = setInterval(() => {
        void poll();
      }, 5000);

      return () => {
        active = false;
        if (interval) clearInterval(interval);
      };
    }, [fetchConsultation, id]),
  );

  // Rider QR countdown timer
  useEffect(() => {
    if (!qrToken || qrExpiresIn <= 0) return;

    const timer = setInterval(() => {
      setQrExpiresIn((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setQrToken("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [qrToken]);

  useEffect(() => {
    if (!qrToken) return;

    void ScreenCapture.preventScreenCaptureAsync("arrival-qr");

    // iOS fallback: invalidate the active QR immediately if a screenshot is taken
    const subscription = ScreenCapture.addScreenshotListener(() => {
      setQrToken("");
      setQrExpiresIn(0);
      Alert.alert(
        "Screenshot Blocked",
        "For your safety, arrival QR codes cannot be screenshotted. Generate a new code when your mechanic is physically with you.",
      );
    });

    return () => {
      subscription.remove();
      void ScreenCapture.allowScreenCaptureAsync("arrival-qr");
    };
  }, [qrToken]);

  // Rider polls for mechanic QR scan
  // Rider polls for mechanic QR scan & syncs expiry/revocation from server
  useEffect(() => {
    if (!isRider || !consultation || consultation.status !== "accepted") {
      setPendingQrScan(null);
      setConfirmExpiresIn(0);
      return;
    }

    let active = true;
    let inFlight = false;

    const checkForScan = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const data = await consultationApi.getPendingQrScan(consultation.id);
        if (!active) return;

        setPendingQrScan((prev) => {
          if (!data) return null;
          if (prev?.challenge_id === data.challenge_id) return prev;
          return data;
        });
      } catch {
        // Silently ignore transient polling errors
      } finally {
        inFlight = false;
      }
    };

    void checkForScan();
    const interval = setInterval(() => {
      void checkForScan();
    }, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isRider, consultation?.id, consultation?.status]);

  // Rider 2-minute Confirm/Reject countdown — auto-dismisses card at 0s
  useEffect(() => {
    if (!pendingQrScan) {
      setConfirmExpiresIn(0);
      return;
    }

    let remaining = getRemainingSeconds(
      pendingQrScan.confirmation_expires_at,
      120,
    );
    setConfirmExpiresIn(remaining);

    const timer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timer);
        setConfirmExpiresIn(0);
        setPendingQrScan(null);
        setQrToken("");
        setQrExpiresIn(0);
        return;
      }
      setConfirmExpiresIn(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [pendingQrScan?.challenge_id]);

  // Clear mechanic waiting state when consultation status moves past "accepted"
  useEffect(() => {
    if (consultation?.status && consultation.status !== "accepted") {
      setMechanicPendingScan(null);
      setMechanicWaitSeconds(0);
    }
  }, [consultation?.status]);

  // Mechanic 2-minute confirmation wait countdown — auto-resets if rider doesn't respond
  useEffect(() => {
    if (!mechanicPendingScan) {
      setMechanicWaitSeconds(0);
      return;
    }

    let remaining = getRemainingSeconds(mechanicPendingScan.expiresAt, 120);
    setMechanicWaitSeconds(remaining);

    const timer = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timer);
        setMechanicWaitSeconds(0);
        setMechanicPendingScan(null);
        Alert.alert(
          "Confirmation Timed Out",
          "The rider didn't confirm within 2 minutes. Ask them to generate a new QR code and scan again.",
        );
        return;
      }
      setMechanicWaitSeconds(remaining);
    }, 1000);

    return () => clearInterval(timer);
  }, [mechanicPendingScan]);

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(activeMode === "mechanic" ? "/(mechanic)/jobs" : "/(tabs)");
  };

  const handleOpenMaps = () => {
    if (!consultation?.latitude || !consultation?.longitude) return;
    const lat = Number(consultation.latitude);
    const lng = Number(consultation.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const label = encodeURIComponent(
      consultation.location_name || `Rider SOS #${consultation.id}`,
    );
    const url =
      Platform.OS === "ios"
        ? `maps:0,0?q=${label}@${lat},${lng}`
        : `geo:0,0?q=${lat},${lng}(${label})`;

    void Linking.openURL(url).catch(() => {
      void Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      );
    });
  };

  // --- Mechanic Actions ---
  const handleAcceptRequest = async () => {
    if (!consultation || !isAssignedMechanic || updating) return;
    setUpdating(true);
    try {
      await consultationApi.accept(consultation.id);
      const fresh = await fetchConsultation();
      setConsultation(fresh);
      await syncDashboardCaches();
      Alert.alert(
        "Job Accepted",
        "Head to the rider's location and scan their arrival QR code when you get there.",
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.status?.[0] ||
        "Unable to accept this consultation.";
      Alert.alert("Action Failed", msg);
    } finally {
      setUpdating(false);
    }
  };

  const handleScanQrToken = async (token: string) => {
    if (!consultation || scanningQr) return;
    setScanningQr(true);
    try {
      const scanData = await consultationApi.scanQr(consultation.id, token);
      setScannerVisible(false);
      setMechanicPendingScan({
        challengeId: scanData.challenge_id,
        expiresAt: scanData.confirmation_expires_at,
      });
      Alert.alert(
        "QR Scanned!",
        "Waiting for the rider to tap 'Confirm Arrival' on their phone. This screen will update automatically.",
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.token?.[0] ||
        "Invalid or expired QR code. Ask the rider to generate a fresh QR.";
      Alert.alert("Scan Rejected", msg);
    } finally {
      setScanningQr(false);
    }
  };

  const handleSaveDiagnosticReport = async (targetStatus: DiagnosticStatus) => {
    if (!consultation || savingReport) return;

    const trimmedFindings = findings.trim();
    if (trimmedFindings.length < 5) {
      Alert.alert(
        "Findings Required",
        "Please describe your diagnostic findings first.",
      );
      return;
    }

    setSavingReport(true);
    try {
      const payload = {
        findings: trimmedFindings,
        recommended_repairs: recommendedRepairs.trim() || null,
        severity,
        status: targetStatus,
      };

      if (diagnosticReport && diagnosticReport.status === "draft") {
        await consultationApi.updateDiagnosticReport(
          diagnosticReport.id,
          payload,
        );
      } else {
        await consultationApi.createDiagnosticReport(consultation.id, payload);
      }

      const fresh = await fetchConsultation();
      setConsultation(fresh);

      Alert.alert(
        targetStatus === "issued" ? "Diagnostic Report Issued" : "Draft Saved",
        targetStatus === "issued"
          ? "The rider can now view your official diagnostic report."
          : "Your diagnostic draft has been saved.",
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Unable to save diagnostic report. Please check your inputs.";
      Alert.alert("Save Failed", msg);
    } finally {
      setSavingReport(false);
    }
  };

  const handleCreateMaintenanceLog = async () => {
    if (!consultation || savingLog) return;

    const trimmedService = serviceType.trim();
    const trimmedOdo = odometerReading.trim();
    const parsedOdo = Number(trimmedOdo);
    const parsedCost = serviceCost.trim() === "" ? null : Number(serviceCost);

    if (!trimmedService) {
      Alert.alert(
        "Service Required",
        "Enter the service performed (e.g., Spark Plug Replacement).",
      );
      return;
    }
    if (trimmedOdo === "" || !Number.isInteger(parsedOdo) || parsedOdo < 0) {
      Alert.alert(
        "Odometer Required",
        "Enter a valid whole-number odometer reading.",
      );
      return;
    }
    if (
      parsedCost !== null &&
      (!Number.isFinite(parsedCost) || parsedCost < 0)
    ) {
      Alert.alert(
        "Invalid Cost",
        "Service cost must be a valid non-negative number.",
      );
      return;
    }

    setSavingLog(true);
    try {
      await consultationApi.createMaintenanceLog({
        consultation_id: consultation.id,
        service_type: trimmedService,
        description: logDescription.trim() || null,
        odometer_reading: parsedOdo,
        cost: parsedCost,
      });

      const fresh = await fetchConsultation();
      setConsultation(fresh);
      setServiceType("");
      setLogDescription("");
      setServiceCost("");
      setShowLogForm(false);

      Alert.alert(
        "Maintenance Logged",
        "Verified maintenance log saved to the motorcycle's history. You can now complete the consultation.",
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Unable to save maintenance log. Please check your inputs.";
      Alert.alert("Save Failed", msg);
    } finally {
      setSavingLog(false);
    }
  };

  const handleCompleteJob = () => {
    if (!consultation || !hasVerifiedLog || completing) return;

    Alert.alert(
      "Complete Consultation?",
      "This marks the job as completed and locks further edits. Make sure all maintenance logs are recorded.",
      [
        { text: "Not Yet", style: "cancel" },
        {
          text: "Complete Job",
          onPress: async () => {
            setCompleting(true);
            try {
              await consultationApi.complete(consultation.id);
              const fresh = await fetchConsultation();
              setConsultation(fresh);
              await syncDashboardCaches();
              Alert.alert(
                "Job Completed!",
                "Great work. This consultation is now complete.",
              );
            } catch (err: any) {
              const msg =
                err?.response?.data?.message ||
                "Unable to complete this consultation.";
              Alert.alert("Cannot Complete", msg);
            } finally {
              setCompleting(false);
            }
          },
        },
      ],
    );
  };

  // --- Rider Actions ---
  const handleGenerateQr = async () => {
    if (!consultation) return;
    setQrLoading(true);
    setQrToken("");
    setQrExpiresIn(0);
    setPendingQrScan(null);
    setConfirmExpiresIn(0);
    try {
      const data = await consultationApi.generateQr(consultation.id);
      setQrToken(data.token);
      setQrExpiresIn(data.expires_in_seconds);
    } catch (err: any) {
      Alert.alert(
        "Unable to Generate QR",
        err?.response?.data?.message ||
          "Something went wrong while generating your QR code.",
      );
    } finally {
      setQrLoading(false);
    }
  };

  const handleConfirmQrArrival = async (confirmed: boolean) => {
    if (!consultation || !pendingQrScan || updating) return;
    setUpdating(true);
    try {
      await consultationApi.confirmQrArrival(
        consultation.id,
        pendingQrScan.challenge_id,
        confirmed,
      );
      setPendingQrScan(null);
      setConfirmExpiresIn(0);
      setQrToken("");
      setQrExpiresIn(0);

      const fresh = await fetchConsultation();
      setConsultation(fresh);

      Alert.alert(
        confirmed ? "Arrival Confirmed" : "Scan Rejected",
        confirmed
          ? "Mechanic arrival is verified. Your consultation is now ongoing."
          : "The scan was rejected. Generate a new QR code when your mechanic arrives.",
      );
    } catch (err: any) {
      const status = err?.response?.status;
      if (status && [404, 409, 410, 422].includes(status)) {
        setPendingQrScan(null);
        setConfirmExpiresIn(0);
        setQrToken("");
        setQrExpiresIn(0);
      }
      Alert.alert(
        "Confirmation Failed",
        err?.response?.data?.message ||
          "This arrival scan has expired. Generate a new QR code to try again.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleSubmitCancellation = async () => {
    const reason = cancellationReason.trim();
    if (reason.length < 10) {
      Alert.alert(
        "Reason Required",
        "Please enter at least 10 characters explaining why.",
      );
      return;
    }
    if (reason.length > 1000) {
      Alert.alert(
        "Reason Too Long",
        "Your cancellation reason cannot exceed 1000 characters.",
      );
      return;
    }
    if (!consultation || cancelling) return;

    setCancelling(true);
    try {
      await consultationApi.cancel(consultation.id, reason);
      setCancelModalVisible(false);
      setCancellationReason("");
      await syncDashboardCaches();
      Alert.alert("Request Cancelled", "Your SOS request has been cancelled.", [
        { text: "OK", onPress: handleGoBack },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Cancellation Failed",
        err?.response?.data?.message || "Unable to cancel this request.",
      );

      // Refresh in case the mechanic logged maintenance work or completed the job.
      try {
        const fresh = await fetchConsultation();
        setConsultation(fresh);
        if (fresh.status !== "accepted" && fresh.status !== "ongoing") {
          setCancelModalVisible(false);
        }
      } catch {
        // Ignore refresh error
      }
    } finally {
      setCancelling(false);
    }
  };

  const handleCancelRequest = () => {
    if (!consultation || !canCancelConsultation || cancelling) {
      return;
    }

    if (consultation.status === "ongoing") {
      Alert.alert(
        "Cancel Ongoing Consultation?",
        "Your mechanic has already arrived and started this consultation. You can still cancel before any repair work is logged, but the agreed diagnostic fee may still apply and your reason will be recorded for review.",
        [
          { text: "Keep Request", style: "cancel" },
          {
            text: "Proceed to Cancel",
            style: "destructive",
            onPress: () => {
              setCancellationReason("");
              setCancelModalVisible(true);
            },
          },
        ],
      );
      return;
    }

    if (consultation.status === "accepted") {
      Alert.alert(
        "Contact Your Mechanic First",
        "Your mechanic has already accepted this request. Please inform them before cancelling.",
        [
          { text: "Keep Request", style: "cancel" },
          {
            text: "Proceed to Cancel",
            style: "destructive",
            onPress: () => {
              setCancellationReason("");
              setCancelModalVisible(true);
            },
          },
        ],
      );
      return;
    }

    Alert.alert(
      "Cancel SOS Request?",
      "Are you sure you want to cancel this pending request?",
      [
        { text: "Keep Request", style: "cancel" },
        {
          text: "Cancel Request",
          style: "destructive",
          onPress: async () => {
            setCancelling(true);
            try {
              await consultationApi.cancel(consultation.id);
              await syncDashboardCaches();
              Alert.alert(
                "Request Cancelled",
                "Your request has been cancelled.",
                [{ text: "OK", onPress: handleGoBack }],
              );
            } catch (err: any) {
              Alert.alert(
                "Cancellation Failed",
                err?.response?.data?.message ||
                  "Unable to cancel this request.",
              );
            } finally {
              setCancelling(false);
            }
          },
        },
      ],
    );
  };

  // --- Loading / Error Guards ---
  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={COLORS.accentPurple} />
        <Text style={styles.loadingText}>Loading consultation...</Text>
      </SafeAreaView>
    );
  }

  if (error || !consultation) {
    return (
      <SafeAreaView style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <Ionicons name="alert-circle-outline" size={42} color={COLORS.danger} />
        <Text style={[styles.errorText, { marginTop: 12 }]}>
          {error || "Consultation not found."}
        </Text>
        <TouchableOpacity
          style={styles.primaryPurpleBtn}
          onPress={handleGoBack}
        >
          <Text
            style={[styles.primaryPurpleBtnText, { paddingHorizontal: 22 }]}
          >
            Go Back
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isSos = consultation.consultation_type === "sos";
  const currentStepIndex = STEPS.findIndex(
    (s) => s.key === consultation.status,
  );
  const bikeTitle =
    [
      getBrandName(consultation.motorcycle?.brand),
      consultation.motorcycle?.model,
    ]
      .filter(Boolean)
      .join(" ") || "Registered Motorcycle";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={handleGoBack}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topEyebrow}>
            {isAssignedMechanic ? "MECHANIC EXECUTION" : "RIDER CONSULTATION"}
          </Text>
          <Text style={styles.topTitle}>Request #{consultation.id}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${statusColor(consultation.status)}18` },
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              { color: statusColor(consultation.status) },
            ]}
          >
            {consultation.status}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Status Stepper */}
        {consultation.status !== "cancelled" && (
          <View style={styles.stepperCard}>
            <View style={styles.stepperRow}>
              {STEPS.map((step, index) => {
                const isDone =
                  currentStepIndex > index ||
                  consultation.status === "completed";
                const isCurrent =
                  currentStepIndex === index &&
                  consultation.status !== "completed";

                return (
                  <View key={step.key} style={styles.stepItem}>
                    <View
                      style={[
                        styles.stepDot,
                        isDone && styles.stepDotDone,
                        isCurrent && styles.stepDotActive,
                      ]}
                    >
                      {isDone ? (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={COLORS.textLight}
                        />
                      ) : (
                        <Text
                          style={[
                            styles.stepDotText,
                            isCurrent && styles.stepDotTextActive,
                          ]}
                        >
                          {index + 1}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.stepLabel,
                        isDone && styles.stepLabelDone,
                        isCurrent && styles.stepLabelActive,
                      ]}
                    >
                      {step.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
        {consultation.status === "cancelled" && (
          <View style={styles.cancelledBanner}>
            <Ionicons
              name="close-circle-outline"
              size={20}
              color={COLORS.danger}
            />
            <Text style={styles.cancelledBannerText}>
              This consultation has been cancelled and is no longer active.
            </Text>
          </View>
        )}
        {/* Completed Job Rating & Feedback */}
        {consultation.status === "completed" && (
          <ConsultationReviewCard
            consultationId={consultation.id}
            mechanicName={consultation.mechanic?.name}
            review={consultation.review}
            isRider={isRider}
            isAssignedMechanic={isAssignedMechanic}
            onReviewSaved={handleReviewSaved}
          />
        )}

        {/* Request Overview Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={isSos ? styles.typePillSos : styles.typePillStandard}>
              <Text
                style={isSos ? styles.typeTextSos : styles.typeTextStandard}
              >
                {isSos ? "SOS RESCUE" : "STANDARD"}
              </Text>
            </View>
            <Text style={styles.feeText}>
              {formatPeso(consultation.agreed_diagnostic_fee)}
            </Text>
          </View>

          <Text style={styles.cardEyebrow}>REPORTED ISSUE</Text>
          <Text style={styles.bodyText}>
            {consultation.issue_description || "No issue description provided."}
          </Text>

          {(consultation.location_name ||
            (consultation.latitude && consultation.longitude)) && (
            <View style={styles.locationRow}>
              <View style={styles.locationLeft}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.locationText} numberOfLines={2}>
                  {consultation.location_name ||
                    `${Number(consultation.latitude).toFixed(5)}, ${Number(
                      consultation.longitude,
                    ).toFixed(5)}`}
                </Text>
              </View>

              {consultation.latitude && consultation.longitude ? (
                <TouchableOpacity
                  style={styles.mapsBtn}
                  onPress={handleOpenMaps}
                >
                  <Ionicons
                    name="navigate-outline"
                    size={13}
                    color={COLORS.accentPurple}
                  />
                  <Text style={styles.mapsBtnText}>Directions</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>

        {/* Counterparty & Motorcycle Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoTile}>
            <Text style={styles.cardEyebrow}>
              {isAssignedMechanic ? "RIDER" : "MECHANIC"}
            </Text>
            <Text
              style={[styles.cardTitle, { marginTop: 6 }]}
              numberOfLines={1}
            >
              {isAssignedMechanic
                ? consultation.user?.name || "Rider"
                : consultation.mechanic?.name || "Assigned Mechanic"}
            </Text>
            {!isAssignedMechanic && consultation.mechanic?.shop_name ? (
              <Text style={styles.metaText} numberOfLines={1}>
                {consultation.mechanic.shop_name}
              </Text>
            ) : null}
          </View>

          <View style={styles.infoTile}>
            <Text style={styles.cardEyebrow}>MOTORCYCLE</Text>
            <Text
              style={[styles.cardTitle, { marginTop: 6 }]}
              numberOfLines={1}
            >
              {bikeTitle}
            </Text>
            <Text style={styles.metaText} numberOfLines={1}>
              Plate: {consultation.motorcycle?.plate_number || "Not listed"}
            </Text>
          </View>
        </View>
        {consultation.mechanic ? (
          <TouchableOpacity
            style={[styles.chatActionCard, openingChat && styles.disabledBtn]}
            onPress={handleOpenChat}
            disabled={openingChat}
            activeOpacity={0.85}
          >
            <View style={styles.chatActionLeft}>
              <View style={styles.chatActionIconBox}>
                <Ionicons
                  name="chatbubble-ellipses"
                  size={20}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.chatActionTextWrap}>
                <Text style={styles.chatActionTitle}>
                  {isAssignedMechanic ? "Message Rider" : "Message Mechanic"}
                </Text>
                <Text style={styles.chatActionSub} numberOfLines={1}>
                  {isAssignedMechanic
                    ? `Chat with ${consultation.user?.name || "the rider"} about this job`
                    : `Send photos or updates to ${consultation.mechanic.name || "your mechanic"}`}
                </Text>
              </View>
            </View>

            <View style={styles.chatActionRight}>
              {chatUnreadCount > 0 ? (
                <View style={styles.chatUnreadPill}>
                  <Text style={styles.chatUnreadPillText}>
                    {chatUnreadCount > 99 ? "99+" : chatUnreadCount}
                  </Text>
                </View>
              ) : null}
              {openingChat ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={COLORS.primary}
                />
              )}
            </View>
          </TouchableOpacity>
        ) : null}

        {/* ================= PENDING STAGE ================= */}
        {isAssignedMechanic && consultation.status === "pending" && (
          <View style={styles.cardDark}>
            <Text style={styles.cardEyebrowLight}>NEW ASSIGNMENT</Text>
            <Text style={styles.cardTitleLight}>Ready to take this job?</Text>
            <Text style={styles.bodyTextLight}>
              Accepting notifies the rider you are on the way and unlocks the
              arrival QR verification step.
            </Text>

            <TouchableOpacity
              style={[styles.primaryGoldBtn, updating && styles.disabledBtn]}
              onPress={handleAcceptRequest}
              disabled={updating}
              activeOpacity={0.85}
            >
              {updating ? (
                <ActivityIndicator color={COLORS.darkBg} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color={COLORS.darkBg}
                  />
                  <Text style={styles.primaryGoldBtnText}>Accept Job</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ================= ACCEPTED STAGE: QR HANDSHAKE ================= */}
        {isAssignedMechanic && consultation.status === "accepted" && (
          <View style={styles.cardDark}>
            <Text style={styles.cardEyebrowLight}>ARRIVAL HANDSHAKE</Text>
            <Text style={styles.cardTitleLight}>Verify Arrival on Site</Text>
            <Text style={styles.bodyTextLight}>
              When you meet the rider, ask them to tap &quot;Generate Arrival
              QR&quot; and scan their code to start the consultation.
            </Text>

            {awaitingRiderConfirmation && (
              <View style={styles.waitingBanner}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.waitingText}>
                  QR scanned! Waiting for the rider to confirm your arrival on
                  their device...
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.primaryGoldBtn}
              onPress={() => setScannerVisible(true)}
              activeOpacity={0.85}
            >
              <Ionicons
                name="qr-code-outline"
                size={19}
                color={COLORS.darkBg}
              />
              <Text style={styles.primaryGoldBtnText}>
                {awaitingRiderConfirmation
                  ? "Scan QR Again"
                  : "Scan Rider's Arrival QR"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {isRider && consultation.status === "accepted" && (
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>
              MECHANIC ARRIVAL VERIFICATION
            </Text>
            <Text style={styles.bodyText}>
              Generate a 60-second QR code for your mechanic to scan once they
              physically arrive.
            </Text>

            {qrToken ? (
              <View style={styles.qrBox}>
                <QRCode value={qrToken} size={210} />
                <Text
                  style={[
                    styles.qrCountdown,
                    {
                      color:
                        qrExpiresIn <= 10 ? COLORS.danger : COLORS.textDark,
                    },
                  ]}
                >
                  QR expires in {qrExpiresIn}s
                </Text>
              </View>
            ) : null}

            {pendingQrScan ? (
              <View style={styles.pendingScanBanner}>
                <Text style={styles.cardTitle}>Mechanic Scan Detected!</Text>
                <Text style={styles.bodyText}>
                  {pendingQrScan.mechanic?.name || "Your assigned mechanic"} has
                  scanned your QR code. Confirm only if they are physically with
                  you.
                </Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.dangerSolidBtn,
                      styles.halfBtn,
                      { marginBottom: 0 },
                      updating && styles.disabledBtn,
                    ]}
                    disabled={updating}
                    onPress={() => handleConfirmQrArrival(false)}
                  >
                    <Text style={styles.dangerSolidText}>Reject</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.completeBtn,
                      styles.halfBtn,
                      { height: 46 },
                      updating && styles.disabledBtn,
                    ]}
                    disabled={updating}
                    onPress={() => handleConfirmQrArrival(true)}
                  >
                    <Text style={[styles.completeBtnText, { fontSize: 14 }]}>
                      Confirm Arrival
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.primaryPurpleBtn, qrLoading && styles.disabledBtn]}
              onPress={handleGenerateQr}
              disabled={qrLoading}
              activeOpacity={0.85}
            >
              {qrLoading ? (
                <ActivityIndicator color={COLORS.textLight} />
              ) : (
                <>
                  <Ionicons
                    name="qr-code-outline"
                    size={18}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.primaryPurpleBtnText}>
                    {qrToken ? "Regenerate Arrival QR" : "Generate Arrival QR"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ================= ONGOING & COMPLETED: DIAGNOSTIC REPORT ================= */}
        {(consultation.status === "ongoing" ||
          consultation.status === "completed") && (
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardEyebrow}>DIAGNOSTIC REPORT</Text>
              {diagnosticReport ? (
                <View
                  style={[
                    styles.severityPill,
                    {
                      backgroundColor: `${severityColor(diagnosticReport.severity)}18`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.severityText,
                      { color: severityColor(diagnosticReport.severity) },
                    ]}
                  >
                    {diagnosticReport.severity} · {diagnosticReport.status}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Issued report (read-only for both roles) */}
            {diagnosticReport && diagnosticReport.status === "issued" ? (
              <View>
                <Text style={styles.label}>Findings</Text>
                <Text style={styles.bodyText}>{diagnosticReport.findings}</Text>

                {diagnosticReport.recommended_repairs ? (
                  <>
                    <Text style={styles.label}>Recommended Repairs</Text>
                    <Text style={styles.bodyText}>
                      {diagnosticReport.recommended_repairs}
                    </Text>
                  </>
                ) : null}
              </View>
            ) : isAssignedMechanic && consultation.status === "ongoing" ? (
              /* Mechanic Draft / Create Form */
              <View>
                <Text style={styles.metaText}>
                  {diagnosticReport
                    ? "Draft saved — edit below or issue it to the rider."
                    : "Record your inspection findings for the rider."}
                </Text>

                <Text style={styles.label}>Severity</Text>
                <View style={styles.chipRow}>
                  {SEVERITY_OPTIONS.map((level) => {
                    const active = severity === level;
                    return (
                      <TouchableOpacity
                        key={level}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setSeverity(level)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {level}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.label}>Findings *</Text>
                <TextInput
                  value={findings}
                  onChangeText={setFindings}
                  placeholder="Example: Fouled spark plug and low battery voltage (11.2V)."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  style={[styles.input, styles.textarea]}
                />

                <Text style={styles.label}>Recommended Repairs (Optional)</Text>
                <TextInput
                  value={recommendedRepairs}
                  onChangeText={setRecommendedRepairs}
                  placeholder="Example: Replace spark plug, recharge battery, check stator output."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  style={[styles.input, styles.textarea]}
                />

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.secondaryOutlineBtn,
                      styles.halfBtn,
                      savingReport && styles.disabledBtn,
                    ]}
                    disabled={savingReport}
                    onPress={() => handleSaveDiagnosticReport("draft")}
                  >
                    <Text style={styles.secondaryOutlineText}>Save Draft</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.primaryPurpleBtn,
                      styles.halfBtn,
                      { height: 46 },
                      savingReport && styles.disabledBtn,
                    ]}
                    disabled={savingReport}
                    onPress={() => handleSaveDiagnosticReport("issued")}
                  >
                    {savingReport ? (
                      <ActivityIndicator color={COLORS.textLight} />
                    ) : (
                      <Text style={styles.primaryPurpleBtnText}>
                        Issue Report
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={styles.metaText}>
                No diagnostic report has been issued yet.
              </Text>
            )}
          </View>
        )}

        {/* ================= ONGOING & COMPLETED: MAINTENANCE LOGS ================= */}
        {(consultation.status === "ongoing" ||
          consultation.status === "completed") && (
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardEyebrow}>
                VERIFIED MAINTENANCE LOGS ({maintenanceLogs.length})
              </Text>
              {isAssignedMechanic && consultation.status === "ongoing" && (
                <TouchableOpacity
                  onPress={() => setShowLogForm((prev) => !prev)}
                >
                  <Text style={styles.mapsBtnText}>
                    {showLogForm ? "Close Form" : "+ Add Log"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {maintenanceLogs.length === 0 ? (
              <Text style={styles.metaText}>
                {isAssignedMechanic
                  ? "Log at least one verified maintenance entry to unlock job completion."
                  : "Work performed by your mechanic will be logged here automatically."}
              </Text>
            ) : (
              maintenanceLogs.map((log) => (
                <View key={log.id} style={styles.logItem}>
                  <View style={styles.logTopRow}>
                    <Text style={styles.logService}>{log.service_type}</Text>
                    <Text style={styles.logCost}>
                      {log.cost != null ? formatPeso(log.cost) : "—"}
                    </Text>
                  </View>
                  {log.description ? (
                    <Text style={[styles.metaText, { color: COLORS.textDark }]}>
                      {log.description}
                    </Text>
                  ) : null}
                  <Text style={styles.metaText}>
                    Odometer: {Number(log.odometer_reading).toLocaleString()} km
                  </Text>
                  <View style={styles.verifiedPill}>
                    <Ionicons
                      name="shield-checkmark"
                      size={12}
                      color={COLORS.success}
                    />
                    <Text style={styles.verifiedPillText}>
                      Mechanic Verified
                    </Text>
                  </View>
                </View>
              ))
            )}

            {/* Mechanic Maintenance Log Form */}
            {isAssignedMechanic &&
              consultation.status === "ongoing" &&
              (showLogForm || maintenanceLogs.length === 0) && (
                <View style={{ marginTop: 10 }}>
                  <Text style={styles.label}>Service Performed *</Text>
                  <TextInput
                    value={serviceType}
                    onChangeText={setServiceType}
                    placeholder="e.g., Spark Plug & Battery Jumpstart"
                    placeholderTextColor={COLORS.textMuted}
                    style={styles.input}
                  />

                  <View style={styles.rowTwo}>
                    <View style={styles.colHalf}>
                      <Text style={styles.label}>Odometer (km) *</Text>
                      <TextInput
                        value={odometerReading}
                        onChangeText={setOdometerReading}
                        placeholder="14250"
                        placeholderTextColor={COLORS.textMuted}
                        keyboardType="number-pad"
                        style={styles.input}
                      />
                    </View>

                    <View style={styles.colHalf}>
                      <Text style={styles.label}>Service Cost (₱)</Text>
                      <TextInput
                        value={serviceCost}
                        onChangeText={setServiceCost}
                        placeholder="450"
                        placeholderTextColor={COLORS.textMuted}
                        keyboardType="decimal-pad"
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>Work Notes (Optional)</Text>
                  <TextInput
                    value={logDescription}
                    onChangeText={setLogDescription}
                    placeholder="Parts replaced or adjustments made..."
                    placeholderTextColor={COLORS.textMuted}
                    multiline
                    style={[styles.input, styles.textarea]}
                  />

                  <TouchableOpacity
                    style={[
                      styles.primaryGoldBtn,
                      savingLog && styles.disabledBtn,
                    ]}
                    disabled={savingLog}
                    onPress={handleCreateMaintenanceLog}
                    activeOpacity={0.85}
                  >
                    {savingLog ? (
                      <ActivityIndicator color={COLORS.darkBg} />
                    ) : (
                      <>
                        <Ionicons
                          name="shield-checkmark-outline"
                          size={18}
                          color={COLORS.darkBg}
                        />
                        <Text style={styles.primaryGoldBtnText}>
                          Save Verified Maintenance Log
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
          </View>
        )}

        {/* ================= MECHANIC COMPLETE BUTTON ================= */}
        {isAssignedMechanic && consultation.status === "ongoing" && (
          <View>
            <TouchableOpacity
              style={[
                styles.completeBtn,
                (!hasVerifiedLog || completing) && styles.disabledBtn,
              ]}
              disabled={!hasVerifiedLog || completing}
              onPress={handleCompleteJob}
              activeOpacity={0.85}
            >
              {completing ? (
                <ActivityIndicator color={COLORS.textLight} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-done-circle-outline"
                    size={20}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.completeBtnText}>
                    Complete Consultation
                  </Text>
                </>
              )}
            </TouchableOpacity>
            {!hasVerifiedLog && (
              <Text style={styles.lockHint}>
                Save at least one verified maintenance log above to unlock job
                completion.
              </Text>
            )}
          </View>
        )}

        {/* ================= RIDER CANCEL BUTTON ================= */}
        {canCancelConsultation && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleCancelRequest}
            disabled={cancelling}
          >
            {cancelling ? (
              <ActivityIndicator size="small" color={COLORS.danger} />
            ) : (
              <Text style={styles.cancelBtnText}>
                {consultation.status === "ongoing"
                  ? "Cancel Ongoing Consultation"
                  : "Cancel Request"}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {isCancelLockedByWork && (
          <View style={styles.cancelLockedBanner}>
            <Ionicons
              name="lock-closed-outline"
              size={16}
              color={COLORS.warning}
            />
            <Text style={styles.cancelLockedText}>
              Repair work has already been logged for this consultation, so
              cancellation is locked.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Mechanic QR Scanner Modal */}
      <QrScannerModal
        visible={scannerVisible}
        submitting={scanningQr}
        onClose={() => setScannerVisible(false)}
        onTokenScanned={handleScanQrToken}
      />

      {/* Rider Accepted Cancellation Modal */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!cancelling) setCancelModalVisible(false);
        }}
      >
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalKeyboardWrap}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Cancel SOS Request?</Text>
              <Text style={styles.modalSubtitle}>
                Tell us why you no longer need assistance. Your mechanic will be
                notified.
              </Text>

              <TextInput
                value={cancellationReason}
                onChangeText={setCancellationReason}
                placeholder="Enter your cancellation reason (min 10 chars)..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                maxLength={1000}
                editable={!cancelling}
                style={[styles.input, styles.textarea]}
              />
              <Text style={styles.charCount}>
                {cancellationReason.length}/1000 characters
              </Text>

              <TouchableOpacity
                style={[
                  styles.dangerSolidBtn,
                  cancelling && styles.disabledBtn,
                ]}
                disabled={cancelling}
                onPress={handleSubmitCancellation}
              >
                {cancelling ? (
                  <ActivityIndicator color={COLORS.textLight} />
                ) : (
                  <Text style={styles.dangerSolidText}>
                    Confirm Cancellation
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalCancelLink}
                disabled={cancelling}
                onPress={() => setCancelModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Keep Request</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
