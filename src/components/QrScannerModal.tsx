import { Ionicons } from "@expo/vector-icons";
import {
    CameraView,
    useCameraPermissions,
    type BarcodeScanningResult,
} from "expo-camera";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

interface QrScannerModalProps {
  visible: boolean;
  submitting: boolean;
  onClose: () => void;
  onTokenScanned: (token: string) => Promise<void> | void;
}

export default function QrScannerModal({
  visible,
  submitting,
  onClose,
  onTokenScanned,
}: QrScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [manualMode, setManualMode] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const scanLockRef = useRef(false);

  useEffect(() => {
    if (visible) {
      scanLockRef.current = false;
      setManualMode(false);
      setManualToken("");
    }
  }, [visible]);

  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (scanLockRef.current || submitting) return;

    const raw = (result.data ?? "").trim();
    if (!raw) return;

    scanLockRef.current = true;
    try {
      await onTokenScanned(raw);
    } finally {
      // Allow re-scanning if modal remains open after an error
      setTimeout(() => {
        scanLockRef.current = false;
      }, 1500);
    }
  };

  const handleManualSubmit = async () => {
    const trimmed = manualToken.trim();
    if (!trimmed || submitting) return;
    await onTokenScanned(trimmed);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={() => {
        if (!submitting) onClose();
      }}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>ARRIVAL VERIFICATION</Text>
            <Text style={styles.title}>Scan Rider&apos;s QR Code</Text>
          </View>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            disabled={submitting}
          >
            <Ionicons name="close" size={22} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>

        {manualMode ? (
          <View style={styles.manualContainer}>
            <Text style={styles.manualTitle}>Manual Token Entry</Text>
            <Text style={styles.manualHint}>
              Paste the 64-character arrival token generated on the rider&apos;s
              screen.
            </Text>

            <TextInput
              value={manualToken}
              onChangeText={setManualToken}
              placeholder="Paste 64-character hex token..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              autoCapitalize="none"
              autoCorrect={false}
              multiline
              style={styles.manualInput}
            />

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                (!manualToken.trim() || submitting) && styles.disabledBtn,
              ]}
              onPress={handleManualSubmit}
              disabled={!manualToken.trim() || submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.darkBg} />
              ) : (
                <Text style={styles.primaryBtnText}>Verify Token</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : !permission ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : !permission.granted ? (
          <View style={styles.centerBox}>
            <Ionicons name="camera-outline" size={46} color={COLORS.primary} />
            <Text style={styles.permTitle}>Camera Permission Needed</Text>
            <Text style={styles.permText}>
              Allow camera access to scan the rider&apos;s arrival QR code and
              start the job.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => void requestPermission()}
            >
              <Text style={styles.primaryBtnText}>Allow Camera Access</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cameraWrapper}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={submitting ? undefined : handleBarcodeScanned}
            />

            <View style={styles.overlay}>
              <View style={styles.frame} />
              <Text style={styles.scanHint}>
                {submitting
                  ? "Verifying QR code..."
                  : "Align the rider's QR code inside the frame"}
              </Text>
              {submitting ? (
                <ActivityIndicator
                  color={COLORS.primary}
                  size="large"
                  style={{ marginTop: 14 }}
                />
              ) : null}
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.modeToggleBtn}
            onPress={() => setManualMode((prev) => !prev)}
            disabled={submitting}
          >
            <Ionicons
              name={manualMode ? "qr-code-outline" : "keypad-outline"}
              size={16}
              color={COLORS.primary}
            />
            <Text style={styles.modeToggleText}>
              {manualMode ? "Use Camera Scanner" : "Enter Token Manually"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  eyebrow: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
  },
  title: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraWrapper: {
    flex: 1,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    backgroundColor: "#000000",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  frame: {
    width: 240,
    height: 240,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: COLORS.primary,
    backgroundColor: "transparent",
  },
  scanHint: {
    color: COLORS.textLight,
    fontFamily: FONTS.bold,
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
    backgroundColor: "rgba(40,17,55,0.8)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  permTitle: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    marginTop: 14,
  },
  permText: {
    color: "rgba(255,255,255,0.72)",
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
  },
  manualContainer: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
  },
  manualTitle: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
  },
  manualHint: {
    color: "rgba(255,255,255,0.7)",
    fontFamily: FONTS.medium,
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  manualInput: {
    marginTop: 16,
    minHeight: 100,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 14,
    color: COLORS.textLight,
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  disabledBtn: {
    opacity: 0.55,
  },
  footer: {
    padding: SPACING.md,
    alignItems: "center",
  },
  modeToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: "rgba(255,214,41,0.35)",
  },
  modeToggleText: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
});
