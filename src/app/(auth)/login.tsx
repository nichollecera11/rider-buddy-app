import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { authApi } from "../../api/auth";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/login.styles";

type FocusedField = "name" | "email" | "otp" | "password" | "confirm" | null;

function extractErrorMessage(error: any, fallback: string): string {
  const errors = error?.response?.data?.errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors).flat()[0];
    if (typeof first === "string" && first.trim()) {
      return first;
    }
  }

  return error?.response?.data?.message || fallback;
}

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();

  useEffect(() => {
    if (typeof params.email === "string" && params.email.trim()) {
      setEmail(params.email.trim());
      setPassword("");
    }
  }, [params.email]);

  const [isRegistering, setIsRegistering] = useState(false);

  // Shared & Sign-In fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Registration Step 1 (Email OTP)
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [showSmsNotice, setShowSmsNotice] = useState(false);

  // Registration Step 2 (Profile + Password)
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState<string | null>(
    null,
  );
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const { login, register } = useAuth();

  // Resend countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const resetRegistrationOtp = () => {
    setOtpSent(false);
    setOtpCode("");
    setDebugOtp(null);
    setResendCooldown(0);
    setVerifiedEmail(null);
    setVerificationToken(null);
    setShowSmsNotice(false);
  };

  const selectMode = (registerMode: boolean) => {
    if (isRegistering === registerMode) return;
    setIsRegistering(registerMode);
    setName("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    resetRegistrationOtp();
  };

  const handleSendOtp = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      Alert.alert(
        "Valid Email Required",
        "Please enter a valid email address.",
      );
      return;
    }

    setSendingOtp(true);
    try {
      const data = await authApi.sendOtp("email", trimmedEmail, "register");
      setEmail(data.identifier);
      setOtpSent(true);
      setOtpCode("");
      setDebugOtp(data.debug_otp ?? null);
      setResendCooldown(data.resend_after_seconds ?? 60);
    } catch (error: any) {
      if (__DEV__) {
        console.log(
          "[OTP SEND ERROR]",
          error?.response?.data ?? error?.message,
        );
      }
      Alert.alert(
        "Could Not Send Code",
        extractErrorMessage(error, "Unable to send verification code."),
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const trimmedOtp = otpCode.replace(/\D/g, "");
    if (trimmedOtp.length !== 6) {
      Alert.alert(
        "6-Digit Code",
        "Please enter the 6-digit verification code.",
      );
      return;
    }

    setVerifyingOtp(true);
    try {
      const data = await authApi.verifyOtp(
        "email",
        email.trim().toLowerCase(),
        trimmedOtp,
        "register",
      );
      setVerifiedEmail(data.identifier);
      setVerificationToken(data.verification_token);
      setDebugOtp(null);
    } catch (error: any) {
      if (__DEV__) {
        console.log(
          "[OTP VERIFY ERROR]",
          error?.response?.data ?? error?.message,
        );
      }
      Alert.alert(
        "Verification Failed",
        extractErrorMessage(error, "Invalid or expired verification code."),
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Required", "Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (error: any) {
      if (__DEV__) {
        console.log("[LOGIN ERROR]", error?.response?.data ?? error?.message);
      }
      Alert.alert(
        "Login Failed",
        extractErrorMessage(error, "Invalid email or password."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteRegistration = async () => {
    if (submitLockRef.current) return;

    if (!verifiedEmail || !verificationToken) {
      Alert.alert("Verify Email", "Please verify your email address first.");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Required", "Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Please use at least 8 characters for your password.",
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Your passwords do not match.");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    try {
      await register(
        name.trim(),
        verifiedEmail,
        password,
        confirmPassword,
        verificationToken,
      );
    } catch (error: any) {
      if (__DEV__) {
        console.log(
          "[REGISTER ERROR]",
          error?.response?.data ?? error?.message,
        );
      }

      const tokenError =
        error?.response?.data?.errors?.email_verification_token?.[0];
      if (tokenError) {
        resetRegistrationOtp();
      }

      Alert.alert(
        "Registration Failed",
        extractErrorMessage(error, "Could not create your account."),
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const isEmailVerified = Boolean(verifiedEmail && verificationToken);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Branding */}
          <View style={styles.brandContainer}>
            <Image
              source={require("../../../assets/images/rider_buddy_temp.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.brandTitle}>Rider Buddy</Text>
            <Text style={styles.brandTagline}>Kasama Mo sa Bawat Biyahe.</Text>
          </View>

          {/* Auth Card */}
          <View style={styles.card}>
            {/* Mode Switcher */}
            <View style={styles.modeTabs}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => selectMode(false)}
                style={[styles.modeTab, !isRegistering && styles.modeTabActive]}
              >
                <Text
                  style={[
                    styles.modeTabText,
                    !isRegistering && styles.modeTabTextActive,
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => selectMode(true)}
                style={[styles.modeTab, isRegistering && styles.modeTabActive]}
              >
                <Text
                  style={[
                    styles.modeTabText,
                    isRegistering && styles.modeTabTextActive,
                  ]}
                >
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>

            {/* ================= SIGN IN MODE ================= */}
            {!isRegistering && (
              <>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "email" && styles.inputWrapperFocused,
                  ]}
                >
                  <Ionicons
                    name="mail-outline"
                    size={19}
                    color={
                      focusedField === "email"
                        ? COLORS.accentPurple
                        : COLORS.textMuted
                    }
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
                    autoComplete="email"
                  />
                </View>

                <Text style={styles.inputLabel}>Password</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedField === "password" && styles.inputWrapperFocused,
                  ]}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color={
                      focusedField === "password"
                        ? COLORS.accentPurple
                        : COLORS.textMuted
                    }
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.textMuted}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    secureTextEntry={!showPassword}
                    autoComplete="current-password"
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={19}
                      color={COLORS.textMuted}
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.forgotRow}>
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: "/(auth)/forgot-password",
                        params: email.trim() ? { email: email.trim() } : {},
                      })
                    }
                    activeOpacity={0.1}
                  >
                    <Text style={styles.forgotText}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[styles.loginBtn, submitting && styles.btnDisabled]}
                  onPress={handleSignIn}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator color={COLORS.darkBg} />
                  ) : (
                    <>
                      <Text style={styles.loginBtnText}>Sign In</Text>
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

            {/* ================= CREATE ACCOUNT MODE ================= */}
            {isRegistering && (
              <>
                {/* 2-Step Progress Strip */}
                <View style={styles.stepRow}>
                  <View style={styles.stepPill}>
                    <View
                      style={[
                        styles.stepDot,
                        isEmailVerified
                          ? styles.stepDotDone
                          : styles.stepDotActive,
                      ]}
                    >
                      {isEmailVerified ? (
                        <Ionicons
                          name="checkmark"
                          size={13}
                          color={COLORS.textLight}
                        />
                      ) : (
                        <Text
                          style={[styles.stepDotText, styles.stepDotTextLight]}
                        >
                          1
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.stepLabel,
                        !isEmailVerified && styles.stepLabelActive,
                      ]}
                    >
                      Verify Email
                    </Text>
                  </View>

                  <View style={styles.stepDivider} />

                  <View style={styles.stepPill}>
                    <View
                      style={[
                        styles.stepDot,
                        isEmailVerified && styles.stepDotActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.stepDotText,
                          isEmailVerified && styles.stepDotTextLight,
                        ]}
                      >
                        2
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.stepLabel,
                        isEmailVerified && styles.stepLabelActive,
                      ]}
                    >
                      Account Setup
                    </Text>
                  </View>
                </View>

                {/* STEP 1: EMAIL OTP VERIFICATION */}
                {!isEmailVerified ? (
                  <>
                    {/* Channel Selector (Email active, Phone SMS ready) */}
                    <View style={styles.channelRow}>
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => setShowSmsNotice(false)}
                        style={[styles.channelChip, styles.channelChipActive]}
                      >
                        <Ionicons
                          name="mail"
                          size={15}
                          color={COLORS.accentPurple}
                        />
                        <Text
                          style={[
                            styles.channelChipText,
                            styles.channelChipTextActive,
                          ]}
                        >
                          Email OTP
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setShowSmsNotice((prev) => !prev)}
                        style={styles.channelChip}
                      >
                        <Ionicons
                          name="phone-portrait-outline"
                          size={15}
                          color={COLORS.textMuted}
                        />
                        <Text style={styles.channelChipText}>Phone SMS</Text>
                        <View style={styles.soonTag}>
                          <Text style={styles.soonTagText}>Soon</Text>
                        </View>
                      </TouchableOpacity>
                    </View>

                    {showSmsNotice && (
                      <View style={styles.smsNoticeBox}>
                        <Ionicons
                          name="information-circle"
                          size={16}
                          color={COLORS.accentPurple}
                        />
                        <Text style={styles.smsNoticeText}>
                          Phone SMS sign-up is pre-configured and will activate
                          at launch. Verify with your email address for now.
                        </Text>
                      </View>
                    )}

                    <Text style={styles.inputLabel}>Email Address</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        focusedField === "email" && styles.inputWrapperFocused,
                      ]}
                    >
                      <Ionicons
                        name="mail-outline"
                        size={19}
                        color={
                          focusedField === "email"
                            ? COLORS.accentPurple
                            : COLORS.textMuted
                        }
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="rider@example.com"
                        placeholderTextColor={COLORS.textMuted}
                        value={email}
                        onChangeText={(value) => {
                          setEmail(value);
                          if (otpSent) {
                            setOtpSent(false);
                            setOtpCode("");
                            setDebugOtp(null);
                          }
                        }}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField(null)}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        autoComplete="email"
                      />
                    </View>

                    {!otpSent ? (
                      <>
                        <Text style={styles.helperHint}>
                          We will send a 6-digit verification code to confirm
                          your email before creating your account.
                        </Text>

                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={[
                            styles.loginBtn,
                            sendingOtp && styles.btnDisabled,
                          ]}
                          onPress={handleSendOtp}
                          disabled={sendingOtp}
                        >
                          {sendingOtp ? (
                            <ActivityIndicator color={COLORS.darkBg} />
                          ) : (
                            <>
                              <Text style={styles.loginBtnText}>
                                Send Verification Code
                              </Text>
                              <Ionicons
                                name="paper-plane"
                                size={16}
                                color={COLORS.darkBg}
                              />
                            </>
                          )}
                        </TouchableOpacity>
                      </>
                    ) : (
                      <View style={styles.otpBox}>
                        <View style={styles.otpBoxHeader}>
                          <Text style={styles.otpBoxTitle}>
                            Enter 6-Digit Code
                          </Text>
                          <TouchableOpacity
                            onPress={handleSendOtp}
                            disabled={resendCooldown > 0 || sendingOtp}
                          >
                            <Text
                              style={[
                                styles.resendBtnText,
                                (resendCooldown > 0 || sendingOtp) &&
                                  styles.resendBtnDisabled,
                              ]}
                            >
                              {resendCooldown > 0
                                ? `Resend in ${resendCooldown}s`
                                : "Resend Code"}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        {debugOtp && (
                          <TouchableOpacity
                            activeOpacity={0.8}
                            style={styles.debugOtpPill}
                            onPress={() => setOtpCode(debugOtp)}
                          >
                            <Text style={styles.debugOtpText}>
                              Dev Code: {debugOtp}
                            </Text>
                            <Text style={styles.debugFillText}>
                              Tap to Fill
                            </Text>
                          </TouchableOpacity>
                        )}

                        <View
                          style={[
                            styles.inputWrapper,
                            focusedField === "otp" &&
                              styles.inputWrapperFocused,
                          ]}
                        >
                          <TextInput
                            style={styles.otpInput}
                            placeholder="000000"
                            placeholderTextColor={COLORS.textMuted}
                            value={otpCode}
                            onChangeText={(text) =>
                              setOtpCode(text.replace(/\D/g, "").slice(0, 6))
                            }
                            onFocus={() => setFocusedField("otp")}
                            onBlur={() => setFocusedField(null)}
                            keyboardType="number-pad"
                            maxLength={6}
                          />
                        </View>

                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={[
                            styles.secondaryDarkBtn,
                            verifyingOtp && styles.btnDisabled,
                          ]}
                          onPress={handleVerifyOtp}
                          disabled={verifyingOtp}
                        >
                          {verifyingOtp ? (
                            <ActivityIndicator color={COLORS.primary} />
                          ) : (
                            <>
                              <Text style={styles.secondaryDarkBtnText}>
                                Verify Code
                              </Text>
                              <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={COLORS.primary}
                              />
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </>
                ) : (
                  /* STEP 2: VERIFIED EMAIL + PROFILE & PASSWORD */
                  <>
                    <View style={styles.verifiedBanner}>
                      <View style={styles.verifiedLeft}>
                        <Ionicons
                          name="checkmark-circle"
                          size={22}
                          color={COLORS.success}
                        />
                        <View style={styles.flex}>
                          <Text style={styles.verifiedTitle}>
                            Email Verified
                          </Text>
                          <Text style={styles.verifiedEmail} numberOfLines={1}>
                            {verifiedEmail}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity onPress={resetRegistrationOtp}>
                        <Text style={styles.changeEmailText}>Change</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.inputLabel}>Full Name</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        focusedField === "name" && styles.inputWrapperFocused,
                      ]}
                    >
                      <Ionicons
                        name="person-outline"
                        size={19}
                        color={
                          focusedField === "name"
                            ? COLORS.accentPurple
                            : COLORS.textMuted
                        }
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Juan Dela Cruz"
                        placeholderTextColor={COLORS.textMuted}
                        value={name}
                        onChangeText={setName}
                        onFocus={() => setFocusedField("name")}
                        onBlur={() => setFocusedField(null)}
                        autoCapitalize="words"
                      />
                    </View>

                    <Text style={styles.inputLabel}>Password</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        focusedField === "password" &&
                          styles.inputWrapperFocused,
                      ]}
                    >
                      <Ionicons
                        name="lock-closed-outline"
                        size={19}
                        color={
                          focusedField === "password"
                            ? COLORS.accentPurple
                            : COLORS.textMuted
                        }
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor={COLORS.textMuted}
                        value={password}
                        onChangeText={setPassword}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => setFocusedField(null)}
                        secureTextEntry={!showPassword}
                        autoComplete="new-password"
                      />
                      <TouchableOpacity
                        style={styles.eyeBtn}
                        onPress={() => setShowPassword(!showPassword)}
                      >
                        <Ionicons
                          name={
                            showPassword ? "eye-off-outline" : "eye-outline"
                          }
                          size={19}
                          color={COLORS.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.helperHint}>
                      Minimum 8 characters with letters and numbers.
                    </Text>

                    <Text style={styles.inputLabel}>Confirm Password</Text>
                    <View
                      style={[
                        styles.inputWrapper,
                        focusedField === "confirm" &&
                          styles.inputWrapperFocused,
                      ]}
                    >
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={19}
                        color={
                          focusedField === "confirm"
                            ? COLORS.accentPurple
                            : COLORS.textMuted
                        }
                        style={styles.inputIcon}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Re-enter your password"
                        placeholderTextColor={COLORS.textMuted}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        onFocus={() => setFocusedField("confirm")}
                        onBlur={() => setFocusedField(null)}
                        secureTextEntry={!showConfirmPassword}
                        autoComplete="new-password"
                      />
                      <TouchableOpacity
                        style={styles.eyeBtn}
                        onPress={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        <Ionicons
                          name={
                            showConfirmPassword
                              ? "eye-off-outline"
                              : "eye-outline"
                          }
                          size={19}
                          color={COLORS.textMuted}
                        />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={[
                        styles.loginBtn,
                        submitting && styles.btnDisabled,
                      ]}
                      onPress={handleCompleteRegistration}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator color={COLORS.darkBg} />
                      ) : (
                        <>
                          <Text style={styles.loginBtnText}>
                            Create Account
                          </Text>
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
              </>
            )}

            {/* Mode Switch Link */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => selectMode(!isRegistering)}
              style={styles.switchLinkBtn}
            >
              <Text style={styles.switchLinkText}>
                {isRegistering
                  ? "Already have an account? "
                  : "New to Rider Buddy? "}
                <Text style={styles.switchLinkBold}>
                  {isRegistering ? "Sign in" : "Create an account"}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.trustFooter}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={COLORS.accentPurple}
            />
            <Text style={styles.footerText}>
              Trust-First Motorcycle Ecosystem • PH
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
