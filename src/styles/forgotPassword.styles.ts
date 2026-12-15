import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  backBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },

  // Header
  headerBlock: {
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.darkBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.darkBg,
    letterSpacing: -0.6,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
    paddingHorizontal: SPACING.sm,
  },

  // Card
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: COLORS.darkBg,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 2,
  },

  // 3-Step Indicator
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.full,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  stepPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  stepPillActive: {
    backgroundColor: COLORS.darkBg,
  },
  stepPillDone: {
    backgroundColor: COLORS.successBg,
  },
  stepText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  stepTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.primary,
  },
  stepTextDone: {
    fontFamily: FONTS.bold,
    color: COLORS.success,
  },

  // Target Email / Verified Pill
  emailBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
    gap: 8,
  },
  emailBannerVerified: {
    backgroundColor: COLORS.successBg,
  },
  emailBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  emailBannerText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
    flex: 1,
  },
  changeLinkText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },

  // Dev Code Quick-Fill Pill (local MAIL_MAILER=log only)
  devCodeBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.accentPurple,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    marginBottom: SPACING.md,
  },
  devCodeLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  devCodeBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.darkBg,
  },

  // Inputs
  inputLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
    marginTop: 10,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgLight,
    borderRadius: RADIUS.lg,
    borderWidth: 1.2,
    borderColor: COLORS.borderLight,
    paddingHorizontal: SPACING.md,
    height: 52,
  },
  inputWrapperFocused: {
    borderColor: COLORS.accentPurple,
    backgroundColor: COLORS.cardWhite,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textDark,
    paddingVertical: 0,
  },
  otpInput: {
    flex: 1,
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.darkBg,
    letterSpacing: 8,
    textAlign: "center",
    paddingVertical: 0,
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 6,
  },
  helperHint: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 6,
  },

  // Buttons
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: SPACING.lg,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.darkBg,
    letterSpacing: -0.2,
  },
  resendBtn: {
    marginTop: SPACING.md,
    paddingVertical: 8,
    alignItems: "center",
  },
  resendText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.accentPurple,
  },
  resendTextMuted: {
    color: COLORS.textMuted,
  },
});
