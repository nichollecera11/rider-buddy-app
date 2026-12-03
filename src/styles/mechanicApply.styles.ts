import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  centeredLoader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.bgLight,
    gap: 12,
  },
  loaderText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
  },

  // Top Header & Stepper
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: COLORS.cardWhite,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 12,
  },
  backCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCanvas,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextGroup: {
    flex: 1,
  },
  headerEyebrow: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  headerTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    letterSpacing: -0.3,
    marginTop: 1,
  },
  stepCounterPill: {
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  stepCounterText: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },

  // Step Progress Bar
  stepperContainer: {
    backgroundColor: COLORS.cardWhite,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  stepPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 4,
  },
  stepPillActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  stepPillCompleted: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.success,
  },
  stepPillLocked: {
    opacity: 0.55,
  },
  stepPillText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  stepPillTextActive: {
    color: COLORS.primary,
  },
  stepPillTextCompleted: {
    color: COLORS.success,
  },

  // Pager
  pagerScroll: {
    flex: 1,
  },
  pageScrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 36,
  },

  // Banners
  rejectionBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FDECEC",
    borderColor: COLORS.danger,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: 10,
  },
  rejectionTitle: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  rejectionBody: {
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  recoveryBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.accentPurple,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: SPACING.md,
    gap: 8,
  },
  recoveryBannerText: {
    flex: 1,
    color: COLORS.accentPurple,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
  },

  // Cards & Form Controls
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  sectionTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
    marginBottom: 14,
  },
  label: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 12,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: "#FFF9F9",
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: "top",
  },
  inlineErrorText: {
    color: COLORS.danger,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    marginTop: 5,
  },

  // OTP Section
  otpRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  otpActionBtn: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  otpActionBtnText: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 12,
  },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.successBg,
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: 10,
    gap: 6,
  },
  verifiedPillText: {
    color: COLORS.success,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },

  // GPS & Toggles
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    marginTop: 12,
    gap: 8,
  },
  gpsBtnPinned: {
    backgroundColor: COLORS.successBg,
    borderColor: COLORS.success,
  },
  gpsBtnText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  gpsBtnTextPinned: {
    color: COLORS.success,
  },
  rowTwoCol: {
    flexDirection: "row",
    gap: 10,
  },
  colHalf: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 10,
  },
  toggleLabel: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  toggleHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 1,
  },

  // ID Type Selector & Security Checklist
  idChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  idChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  idChipActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  idChipText: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
  },
  idChipTextActive: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
  },
  securityBox: {
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.lg,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "rgba(76, 36, 107, 0.25)",
  },
  securityBoxHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  securityBoxTitle: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 12,
  },
  securityBullet: {
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },

  // KYC Photo Card
  photoCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  photoCardError: {
    borderColor: COLORS.danger,
  },
  photoCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  photoTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 8,
  },
  photoTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    flex: 1,
  },
  tagDone: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  tagDoneText: {
    color: COLORS.success,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
  },
  tagRequired: {
    backgroundColor: "#FFF3CD",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  tagRequiredText: {
    color: "#946200",
    fontFamily: FONTS.extraBold,
    fontSize: 10,
  },
  tagOptional: {
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  tagOptionalText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  photoHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 8,
  },
  liveCameraBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  liveCameraBadgeText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  previewWrapper: {
    marginTop: 12,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  previewImage: {
    width: "100%",
    height: 185,
    resizeMode: "cover",
  },
  photoBtnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  captureBtnPrimary: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.full,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  captureBtnPrimaryText: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  captureBtnSecondary: {
    backgroundColor: COLORS.bgCanvas,
    borderRadius: RADIUS.full,
    paddingHorizontal: 18,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  captureBtnSecondaryText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },

  // Attestation / Checkbox
  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
    gap: 10,
  },
  checkboxRowError: {
    borderColor: COLORS.danger,
  },
  checkboxText: {
    flex: 1,
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    lineHeight: 18,
  },

  // Review Summary
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 12,
  },
  summaryKey: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
  },
  summaryVal: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 12,
    flex: 1,
    textAlign: "right",
  },

  // Bottom Sticky Bar
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.cardWhite,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 10,
  },
  prevBtn: {
    paddingHorizontal: 18,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCanvas,
    alignItems: "center",
    justifyContent: "center",
  },
  prevBtnText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  nextBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextBtnDisabled: {
    opacity: 0.6,
  },
  nextBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
});
