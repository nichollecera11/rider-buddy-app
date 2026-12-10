import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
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
import { securityApi } from "../api/security";
import { COLORS } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { securityStyles as styles } from "../styles/security.styles";

type FieldErrors = {
  current_password?: string;
  password?: string;
  password_confirmation?: string;
};

export default function SecurityScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [logoutOtherDevices, setLogoutOtherDevices] = useState(true);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [revokingSessions, setRevokingSessions] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const hasMinLength = newPassword.length >= 8;
  const isDifferent =
    newPassword.length > 0 &&
    currentPassword.length > 0 &&
    newPassword !== currentPassword;
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const canSubmit =
    !submitting &&
    currentPassword.length > 0 &&
    hasMinLength &&
    isDifferent &&
    passwordsMatch;

  const clearFieldError = (field: keyof FieldErrors) => {
    if (!fieldErrors[field]) return;
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleUpdatePassword = async () => {
    const localErrors: FieldErrors = {};

    if (!currentPassword) {
      localErrors.current_password = "Please enter your current password.";
    }
    if (!hasMinLength) {
      localErrors.password = "New password must be at least 8 characters.";
    } else if (newPassword === currentPassword) {
      localErrors.password =
        "New password must be different from your current password.";
    }
    if (!passwordsMatch) {
      localErrors.password_confirmation =
        "New password confirmation does not match.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      const result = await securityApi.updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
        logout_other_devices: logoutOtherDevices,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Alert.alert("Password Updated", result.message, [
        { text: "Done", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      const serverErrors = error?.response?.data?.errors;
      if (serverErrors && typeof serverErrors === "object") {
        setFieldErrors({
          current_password: serverErrors.current_password?.[0],
          password: serverErrors.password?.[0],
          password_confirmation: serverErrors.password_confirmation?.[0],
        });
        return;
      }

      const msg =
        error?.response?.data?.message ||
        "Could not update your password right now. Please try again.";
      Alert.alert("Update Failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoutOtherDevices = () => {
    Alert.alert(
      "Sign Out Other Devices",
      "This will sign out all other phones or sessions logged into your Rider Buddy account while keeping this device signed in.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out Others",
          style: "destructive",
          onPress: async () => {
            setRevokingSessions(true);
            try {
              const result = await securityApi.logoutOtherDevices();
              Alert.alert("Sessions Updated", result.message);
            } catch (error: any) {
              const msg =
                error?.response?.data?.message ||
                "Could not sign out other devices right now.";
              Alert.alert("Request Failed", msg);
            } finally {
              setRevokingSessions(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          activeOpacity={0.75}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={18} color={COLORS.accentPurple} />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.topBarTag}>
          <Ionicons name="shield-checkmark" size={13} color={COLORS.success} />
          <Text style={styles.topBarTagText}>Protected</Text>
        </View>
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
          <Text style={styles.headerEyebrow}>ACCOUNT PROTECTION</Text>
          <Text style={styles.headerTitle}>Security & Password</Text>
          <Text style={styles.headerSubtitle}>
            Keep your Rider Buddy garage, LTO papers, and active sessions safe.
          </Text>

          {/* Signed-in Identity Summary */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconBox}>
              <Ionicons name="lock-closed" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.heroTextGroup}>
              <Text style={styles.heroTitle} numberOfLines={1}>
                {user?.name || "Rider Account"}
              </Text>
              <Text style={styles.heroEmail} numberOfLines={1}>
                {user?.email || "Active Sanctum session"}
              </Text>
            </View>
          </View>

          {/* Change Password Card */}
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>CREDENTIALS</Text>
            <Text style={styles.cardTitle}>Change Password</Text>

            {/* Current Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Current Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  fieldErrors.current_password && styles.inputWrapperError,
                ]}
              >
                <Ionicons
                  name="key-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your current password"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showCurrent}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={currentPassword}
                  onChangeText={(value) => {
                    setCurrentPassword(value);
                    clearFieldError("current_password");
                  }}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrent((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showCurrent ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {fieldErrors.current_password ? (
                <Text style={styles.errorText}>
                  {fieldErrors.current_password}
                </Text>
              ) : null}
            </View>

            {/* New Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>New Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  fieldErrors.password && styles.inputWrapperError,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="At least 8 characters"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showNew}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={newPassword}
                  onChangeText={(value) => {
                    setNewPassword(value);
                    clearFieldError("password");
                  }}
                />
                <TouchableOpacity
                  onPress={() => setShowNew((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showNew ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {fieldErrors.password ? (
                <Text style={styles.errorText}>{fieldErrors.password}</Text>
              ) : null}
            </View>

            {/* Confirm Password */}
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Confirm New Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  fieldErrors.password_confirmation && styles.inputWrapperError,
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Re-enter your new password"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearFieldError("password_confirmation");
                  }}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirm((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showConfirm ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
              {fieldErrors.password_confirmation ? (
                <Text style={styles.errorText}>
                  {fieldErrors.password_confirmation}
                </Text>
              ) : null}
            </View>

            {/* Live Rule Checklist */}
            <View style={styles.checklistBox}>
              <View style={styles.checkRow}>
                <Ionicons
                  name={hasMinLength ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={hasMinLength ? COLORS.success : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.checkText,
                    hasMinLength && styles.checkTextPass,
                  ]}
                >
                  At least 8 characters long
                </Text>
              </View>

              <View style={styles.checkRow}>
                <Ionicons
                  name={isDifferent ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={isDifferent ? COLORS.success : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.checkText,
                    isDifferent && styles.checkTextPass,
                  ]}
                >
                  Different from your current password
                </Text>
              </View>

              <View style={styles.checkRow}>
                <Ionicons
                  name={passwordsMatch ? "checkmark-circle" : "ellipse-outline"}
                  size={16}
                  color={passwordsMatch ? COLORS.success : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.checkText,
                    passwordsMatch && styles.checkTextPass,
                  ]}
                >
                  New password and confirmation match
                </Text>
              </View>
            </View>

            {/* Logout Other Devices Option */}
            <View style={styles.switchRow}>
              <View style={styles.switchTextGroup}>
                <Text style={styles.switchTitle}>Sign out other devices</Text>
                <Text style={styles.switchSubtitle}>
                  Revoke older phone sessions while keeping this device active
                </Text>
              </View>
              <Switch
                value={logoutOtherDevices}
                onValueChange={setLogoutOtherDevices}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>

            {/* Primary Save Button */}
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                !canSubmit && styles.primaryBtnDisabled,
              ]}
              activeOpacity={0.85}
              disabled={!canSubmit}
              onPress={handleUpdatePassword}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.darkBg} />
              ) : (
                <>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={18}
                    color={COLORS.darkBg}
                  />
                  <Text style={styles.primaryBtnText}>Update Password</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Active Sessions Card */}
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>DEVICE SESSIONS</Text>
            <Text style={styles.cardTitle}>Manage Other Devices</Text>
            <Text style={styles.cardDescription}>
              Logged into Rider Buddy on a borrowed or old phone? Revoke every
              other active session in one tap without signing out here.
            </Text>

            <TouchableOpacity
              style={[
                styles.secondaryBtn,
                revokingSessions && styles.primaryBtnDisabled,
              ]}
              activeOpacity={0.85}
              disabled={revokingSessions}
              onPress={handleLogoutOtherDevices}
            >
              {revokingSessions ? (
                <ActivityIndicator color={COLORS.danger} />
              ) : (
                <>
                  <Ionicons
                    name="phone-portrait-outline"
                    size={17}
                    color={COLORS.danger}
                  />
                  <Text style={styles.secondaryBtnText}>
                    Sign Out Other Devices
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
