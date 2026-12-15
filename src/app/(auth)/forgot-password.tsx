import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { authApi } from "../../api/auth";
import { COLORS } from "../../constants/theme";
import { styles } from "../../styles/forgotPassword.styles";

type ResetStep = 1 | 2 | 3;

function extractErrorMessage(error: any, fallback: string): string {
  const errors = error?.response?.data?.errors;
  if (errors && typeof errors === "object") {
    const firstKey = Object.keys(errors)[0];
    const firstMsg = firstKey ? errors[firstKey]?.[0] : null;
    if (firstMsg) return String(firstMsg);
  }
  return error?.response?.data?.message || fallback;
}

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  const [step, setStep] = useState<ResetStep>(1);
  const [email, setEmail] = useState(
    typeof params.email === "string" ? params.email : "",
  );
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resetToken, setResetToken] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submitLockRef = useRef(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleBackToLogin = (prefillEmail?: string) => {
    if (prefillEmail) {
      router.replace({
        pathname: "/(auth)/login",
        params: { email: prefillEmail },
      });
      return;
    }

    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  const resetToEmailStep = () => {
    setStep(1);
    setOtp("");
    setDebugOtp(null);
    setResetToken("");
    setVerifiedEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSendResetCode = async () => {
    if (submitLockRef.current) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      Alert.alert(
        "Valid Email Required",
        "Please enter your registered email address.",
      );
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const data = await authApi.sendOtp(
        "email",
        trimmedEmail,
        "reset_password",
      );
      setEmail(data.identifier);
      setResendCooldown(data.resend_after_seconds || 60);
      setDebugOtp(data.debug_otp ?? null);
      setOtp("");
      setStep(2);
    } catch (error: any) {
      Alert.alert(
        "Unable to Send Code",
        extractErrorMessage(
          error,
          "Could not send a password reset code right now.",
        ),
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleVerifyResetCode = async () => {
    if (submitLockRef.current) return;

    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      Alert.alert(
        "Enter 6-Digit Code",
        "Please enter the 6-digit code sent to your email.",
      );
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const data = await authApi.verifyOtp(
        "email",
        email.trim().toLowerCase(),
        cleanedOtp,
        "reset_password",
      );
      setVerifiedEmail(data.identifier);
      setResetToken(data.verification_token);
      setDebugOtp(null);
      setStep(3);
    } catch (error: any) {
      Alert.alert(
        "Verification Failed",
        extractErrorMessage(error, "Invalid or expired reset code."),
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (submitLockRef.current) return;

    if (!verifiedEmail || !resetToken) {
      resetToEmailStep();
      Alert.alert("Session Expired", "Please request a fresh reset code.");
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Please use at least 8 characters for your new password.",
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Your new passwords do not match.");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      const res = await authApi.resetPassword(
        verifiedEmail,
        password,
        confirmPassword,
        resetToken,
      );

      Alert.alert(
        "Password Reset",
        res.message ||
          "Your password has been updated. Please sign in with your new password.",
        [
          {
            text: "Sign In",
            onPress: () => handleBackToLogin(verifiedEmail),
          },
        ],
        { cancelable: false },
      );
    } catch (error: any) {
      const tokenError = error?.response?.data?.errors?.reset_token?.[0];
      if (tokenError) {
        resetToEmailStep();
      }
      Alert.alert(
        "Reset Failed",
        extractErrorMessage(error, "Could not update your password."),
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => handleBackToLogin()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={16} color={COLORS.textDark} />
          <Text style={styles.backBtnText}>Back to Sign In</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <View style={styles.iconBadge}>
              <Ionicons
                name={step === 3 ? "lock-open-outline" : "key-outline"}
                size={28}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.title}>
              {step === 1 && "Forgot Password"}
              {step === 2 && "Check Your Email"}
              {step === 3 && "Create New Password"}
            </Text>
            <Text style={styles.subtitle}>
              {step === 1 &&
                "Enter the email linked to your Rider Buddy account and we'll send a 6-digit reset code."}
              {step === 2 &&
                "Enter the 6-digit reset code sent to your inbox. Check Spam if you don't see it right away."}
              {step === 3 &&
                "Choose a strong new password. All other active sessions will be signed out for security."}
            </Text>
          </View>

          <View style={styles.card}>
            {/* 3-Step Strip */}
            <View style={styles.stepRow}>
              <View
                style={[
                  styles.stepPill,
                  step === 1 && styles.stepPillActive,
                  step > 1 && styles.stepPillDone,
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    step === 1 && styles.stepTextActive,
                    step > 1 && styles.stepTextDone,
                  ]}
                >
                  1. Email
                </Text>
              </View>
              <View
                style={[
                  styles.stepPill,
                  step === 2 && styles.stepPillActive,
                  step > 2 && styles.stepPillDone,
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    step === 2 && styles.stepTextActive,
                    step > 2 && styles.stepTextDone,
                  ]}
                >
                  2. Code
                </Text>
              </View>
              <View
                style={[styles.stepPill, step === 3 && styles.stepPillActive]}
              >
                <Text
                  style={[styles.stepText, step === 3 && styles.stepTextActive]}
                >
                  3. Password
                </Text>
              </View>
            </View>

            {/* STEP 1: EMAIL */}
            {step === 1 && (
              <>
                <Text style={styles.inputLabel}>Registered Email Address</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "email" && styles.inputWrapperFocused,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={19}
                    color={COLORS.textMuted}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="rider@example.com"
                    placeholderTextColor={COLORS.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={handleSendResetCode}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, submitting && styles.btnDisabled]}
                  onPress={handleSendResetCode}
                  disabled={submitting}
                  activeOpacity={0.85}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Send Reset Code</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={18}
                        color={COLORS.darkBg}
                      />
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}

            {/* STEP 2: 6-DIGIT OTP */}
            {step === 2 && (
              <>
                <View style={styles.emailBanner}>
                  <View style={styles.emailBannerLeft}>
                    <Ionicons
                      name="mail"
                      size={16}
                      color={COLORS.accentPurple}
                    />
                    <Text style={styles.emailBannerText} numberOfLines={1}>
                      {email}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={resetToEmailStep}>
                    <Text style={styles.changeLinkText}>Change</Text>
                  </TouchableOpacity>
                </View>

                {debugOtp && (
                  <TouchableOpacity
                    style={styles.devCodeBox}
                    onPress={() => setOtp(debugOtp)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.devCodeLabel}>
                      Dev Code: {debugOtp}
                    </Text>
                    <Text style={styles.devCodeBtnText}>Tap to Fill</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.inputLabel}>6-Digit Reset Code</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "otp" && styles.inputWrapperFocused,
                  ]}
                >
                  <TextInput
                    style={styles.otpInput}
                    placeholder="000000"
                    placeholderTextColor={COLORS.textMuted}
                    value={otp}
                    onChangeText={(text) =>
                      setOtp(text.replace(/\D/g, "").slice(0, 6))
                    }
                    onFocus={() => setFocusedField("otp")}
                    onBlur={() => setFocusedField(null)}
                    keyboardType="number-pad"
                    maxLength={6}
                    returnKeyType="done"
                    onSubmitEditing={handleVerifyResetCode}
                  />
                </View>
                <Text style={styles.helperHint}>
                  Code expires in 10 minutes.
                </Text>

                <TouchableOpacity
                  style={[styles.primaryBtn, submitting && styles.btnDisabled]}
                  onPress={handleVerifyResetCode}
                  disabled={submitting}
                  activeOpacity={0.85}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Verify Code</Text>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={18}
                        color={COLORS.darkBg}
                      />
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.resendBtn}
                  onPress={handleSendResetCode}
                  disabled={submitting || resendCooldown > 0}
                >
                  <Text
                    style={[
                      styles.resendText,
                      resendCooldown > 0 && styles.resendTextMuted,
                    ]}
                  >
                    {resendCooldown > 0
                      ? `Resend code in ${resendCooldown}s`
                      : "Didn't receive a code? Resend"}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* STEP 3: NEW PASSWORD */}
            {step === 3 && (
              <>
                <View style={[styles.emailBanner, styles.emailBannerVerified]}>
                  <View style={styles.emailBannerLeft}>
                    <Ionicons
                      name="shield-checkmark"
                      size={17}
                      color={COLORS.success}
                    />
                    <Text style={styles.emailBannerText} numberOfLines={1}>
                      {verifiedEmail}
                    </Text>
                  </View>
                </View>

                <Text style={styles.inputLabel}>New Password</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "password" && styles.inputWrapperFocused,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color={COLORS.textMuted}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="At least 8 characters"
                    placeholderTextColor={COLORS.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword((prev) => !prev)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={19}
                      color={COLORS.textMuted}
                    />
                  </TouchableOpacity>
                </View>

                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "confirm" && styles.inputWrapperFocused,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color={COLORS.textMuted}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Re-enter your new password"
                    placeholderTextColor={COLORS.textMuted}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => setFocusedField("confirm")}
                    onBlur={() => setFocusedField(null)}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    returnKeyType="done"
                    onSubmitEditing={handleResetPassword}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={19}
                      color={COLORS.textMuted}
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, submitting && styles.btnDisabled]}
                  onPress={handleResetPassword}
                  disabled={submitting}
                  activeOpacity={0.85}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>Reset Password</Text>
                      <Ionicons
                        name="checkmark-done"
                        size={18}
                        color={COLORS.darkBg}
                      />
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
