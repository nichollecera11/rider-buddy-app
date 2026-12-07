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
});
