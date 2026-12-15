import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const motorcycleRegisterStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  flex: {
    flex: 1,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.bgLight,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },

  backButtonPlaceholder: {
    width: 38,
    height: 38,
  },

  topTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    letterSpacing: -0.3,
  },

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 60,
  },

  headerEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },

  pageTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 25,
    color: COLORS.textDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },

  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: SPACING.md,
  },

  // Form Sections
  section: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
    letterSpacing: -0.2,
    marginBottom: 14,
  },

  field: {
    marginBottom: 14,
  },

  label: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
  },

  input: {
    height: 48,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
  },

  selectInput: {
    height: 48,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  selectText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textDark,
  },

  placeholder: {
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  // Choice Chips
  choiceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },

  choice: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },

  choiceSelected: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },

  choiceText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  choiceTextSelected: {
    color: COLORS.primary,
  },

  // Switches
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    gap: 12,
  },

  switchRowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 6,
    paddingTop: 14,
  },

  switchTextContainer: {
    flex: 1,
  },

  switchTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textDark,
  },

  switchDescription: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 17,
  },

  // Submit Button
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: SPACING.sm,
  },

  submitButtonDisabled: {
    opacity: 0.65,
  },

  submitButtonText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.darkBg,
    letterSpacing: -0.2,
  },

  // Brand Picker Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 7, 30, 0.55)",
    justifyContent: "flex-end",
  },

  modalSheet: {
    backgroundColor: COLORS.cardWhite,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: "75%",
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },

  modalTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.textDark,
  },

  modalSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: SPACING.md,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },

  modalSearchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
  },

  brandItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },

  brandItemText: {
    fontFamily: FONTS.semiBold,
    fontSize: 15,
    color: COLORS.textDark,
  },

  brandItemTextSelected: {
    fontFamily: FONTS.extraBold,
    color: COLORS.accentPurple,
  },
  // AI CR Scanner Card
  aiCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  aiCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  aiEyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 215, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  aiEyebrowText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.primary,
    letterSpacing: 0.8,
  },

  aiTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.textLight,
    letterSpacing: -0.3,
  },

  aiSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#CFC7D8",
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 14,
  },

  aiActionRow: {
    flexDirection: "row",
    gap: 10,
  },

  aiPrimaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },

  aiPrimaryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.darkBg,
  },

  aiSecondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: RADIUS.full,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },

  aiSecondaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textLight,
  },

  aiScanningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 12,
  },

  aiScanningText: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textLight,
  },

  aiPreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: 12,
  },

  aiPreviewThumb: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },

  aiPreviewInfo: {
    flex: 1,
  },

  aiPreviewLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textLight,
  },

  aiPreviewSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: "#CFC7D8",
    marginTop: 2,
  },

  aiBannerSuccess: {
    backgroundColor: "rgba(32, 165, 115, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(32, 165, 115, 0.35)",
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 12,
  },

  aiBannerError: {
    backgroundColor: "rgba(239, 68, 68, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.42)",
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 12,
  },

  aiBannerWarn: {
    backgroundColor: "rgba(255, 152, 0, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(255, 152, 0, 0.42)",
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 12,
  },

  aiBannerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },

  aiBannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },

  aiBannerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.textLight,
  },

  aiBannerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },

  aiBannerBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    color: COLORS.textLight,
    letterSpacing: 0.5,
  },

  aiBannerText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#EFEAF4",
    lineHeight: 17,
  },

  aiWarningItem: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: "#FDE68A",
    lineHeight: 16,
    marginTop: 4,
  },

  // Field Label + Confidence Check Pill
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  labelInline: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
  },

  checkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 152, 0, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },

  checkBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.warning,
  },

  inputNeedsCheck: {
    borderColor: COLORS.warning,
    backgroundColor: "#FFFBF2",
  },
});
