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
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },

  // Branding Header
  brandContainer: {
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  logoImage: {
    width: 104,
    height: 104,
    marginBottom: SPACING.xs,
  },
  brandTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
    color: COLORS.darkBg,
    letterSpacing: -0.7,
    textAlign: "center",
  },
  brandTagline: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 3,
    textAlign: "center",
  },

  // Auth Card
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

  // Segmented Sign In / Create Account Switcher
  modeTabs: {
    flexDirection: "row",
    backgroundColor: COLORS.bgLight,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 4,
    marginBottom: SPACING.md,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  modeTabActive: {
    backgroundColor: COLORS.darkBg,
  },
  modeTabText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  modeTabTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.primary,
  },

  // Registration Step Indicator
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  stepPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotActive: {
    backgroundColor: COLORS.accentPurple,
    borderColor: COLORS.accentPurple,
  },
  stepDotDone: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  stepDotText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  stepDotTextLight: {
    color: COLORS.textLight,
  },
  stepLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  stepLabelActive: {
    color: COLORS.textDark,
  },
  stepDivider: {
    flex: 1,
    height: 1.5,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: 10,
  },

  // Verification Channel Pills (Email active, Phone SMS ready for launch)
  channelRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  channelChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgLight,
  },
  channelChipActive: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.accentPurple,
  },
  channelChipText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  channelChipTextActive: {
    color: COLORS.accentPurple,
  },
  soonTag: {
    backgroundColor: COLORS.borderLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  soonTagText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    color: COLORS.textMuted,
    textTransform: "uppercase",
  },
  smsNoticeBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 8,
  },
  smsNoticeText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.accentPurple,
    lineHeight: 16,
  },

  // Inputs
  inputLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
    marginTop: 12,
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
    marginTop: 5,
    lineHeight: 16,
  },

  // OTP Sent Banner & Resend Row
  otpBox: {
    marginTop: SPACING.md,
    padding: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  otpBoxHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  otpBoxTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  resendBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  resendBtnDisabled: {
    color: COLORS.textMuted,
  },
  debugOtpPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
  },
  debugOtpText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  debugFillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.darkBg,
    textDecorationLine: "underline",
  },

  // Verified Email Summary Pill (Step 2)
  verifiedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.successBg,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
    gap: 8,
  },
  verifiedLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  verifiedTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.success,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  verifiedEmail: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  changeEmailText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },

  // Buttons
  loginBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: SPACING.lg,
  },
  secondaryDarkBtn: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.full,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  secondaryDarkBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.primary,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  loginBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.darkBg,
    letterSpacing: -0.2,
  },

  // Mode Switch Footer Link
  switchLinkBtn: {
    marginTop: SPACING.md,
    paddingVertical: 6,
    alignItems: "center",
  },
  switchLinkText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  switchLinkBold: {
    fontFamily: FONTS.extraBold,
    color: COLORS.accentPurple,
  },

  // Bottom Trust Badge
  trustFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: SPACING.lg,
  },
  footerText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  forgotRow: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  forgotText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
});
