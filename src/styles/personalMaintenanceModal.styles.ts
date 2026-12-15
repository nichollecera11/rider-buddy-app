import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const diyStyles = StyleSheet.create({
  // Section Action & Filter Bar
  addDiyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    flexShrink: 0,
  },
  addDiyBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.darkBg,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  filterChipActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  filterChipText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  filterChipTextActive: {
    color: COLORS.primary,
  },

  // Personal DIY Badge & Card Actions
  diyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  diyBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.accentPurple,
    letterSpacing: 0.4,
  },
  diyActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconActionBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteActionBtn: {
    backgroundColor: "rgba(244, 67, 54, 0.08)",
    borderColor: "rgba(244, 67, 54, 0.22)",
  },

  // Modal Layout
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(24, 10, 34, 0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: COLORS.bgLight,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: "90%",
    paddingBottom: 26,
  },
  handleWrap: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.borderLight,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  modalTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.textDark,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  formScroll: {
    paddingHorizontal: SPACING.md,
    paddingTop: 14,
    paddingBottom: 24,
  },

  // Presets
  presetLabel: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  presetWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 16,
  },
  presetChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  presetChipActive: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.accentPurple,
  },
  presetChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  presetChipTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.accentPurple,
  },

  // Inputs
  fieldGroup: {
    marginBottom: 14,
  },
  twoColRow: {
    flexDirection: "row",
    gap: 10,
  },
  halfCol: {
    flex: 1,
  },
  label: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
  },
  optionalTag: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  input: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
  },
  textArea: {
    minHeight: 86,
    textAlignVertical: "top",
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.danger,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 6,
  },
  submitBtnDisabled: {
    opacity: 0.65,
  },
  submitBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.darkBg,
  },
});
