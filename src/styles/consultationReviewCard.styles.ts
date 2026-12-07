import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const reviewCardStyles = StyleSheet.create({
  // Interactive Dark Prompt Card (Unrated Completed Job)
  promptCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: 14,
  },
  eyebrowGold: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  titleLight: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    marginTop: 4,
  },
  subtitleLight: {
    color: "rgba(255,255,255,0.75)",
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },

  // Star Selector Row
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 6,
    paddingHorizontal: 6,
  },
  starButton: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  starButtonActive: {
    backgroundColor: "rgba(255,214,41,0.18)",
  },
  ratingLabel: {
    textAlign: "center",
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    fontSize: 12,
    marginBottom: 12,
  },

  // Dark Form Inputs
  inputLabelLight: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: FONTS.bold,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 6,
  },
  inputDark: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textLight,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  textareaDark: {
    minHeight: 82,
    textAlignVertical: "top",
  },

  // Buttons
  submitBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  cancelEditBtn: {
    marginTop: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  cancelEditText: {
    color: "rgba(255,255,255,0.75)",
    fontFamily: FONTS.bold,
    fontSize: 13,
  },

  // Submitted Review Summary Card
  summaryCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: 14,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrowMuted: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  editPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  editPillText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  summaryStarsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 10,
  },
  summaryScoreText: {
    marginLeft: 6,
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  summaryHeadline: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginTop: 8,
  },
  summaryComment: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  summaryDate: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 10,
  },
});
