import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS } from "../constants/theme";

export const aiScanStyles = StyleSheet.create({
  sectionHeader: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  sectionHeaderSpaced: {
    marginTop: 10,
  },
  aiHelperHint: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 10,
    lineHeight: 17,
  },
  scanningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  scanningTextWrap: {
    flex: 1,
  },
  scanningTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  scanningSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },

  // Rejected (Blurry / Wrong Document) Banner
  rejectedBanner: {
    backgroundColor: "rgba(239, 68, 68, 0.10)",
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 10,
  },
  bannerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  rejectedTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.danger,
    flex: 1,
  },
  rejectedTag: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  rejectedTagText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    color: COLORS.textLight,
    letterSpacing: 0.4,
  },
  rejectedBody: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 17,
  },

  // Accepted Auto-Fill Banner
  successBanner: {
    backgroundColor: "rgba(32, 165, 115, 0.10)",
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADIUS.md,
    padding: 11,
    marginBottom: 10,
  },
  successTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.success,
  },
  successBody: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 17,
  },
  warningNote: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.warning,
    marginTop: 5,
    lineHeight: 16,
  },

  // Manual Fallback Banner (provider down / offline / rate limit)
  fallbackBanner: {
    backgroundColor: "rgba(245, 158, 11, 0.12)",
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  fallbackText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textDark,
    lineHeight: 17,
  },

  // Label + Confidence Pill + Highlighted Input
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  labelNoMargin: {
    marginBottom: 0,
  },
  reviewPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(245, 158, 11, 0.16)",
    borderWidth: 1,
    borderColor: COLORS.warning,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  reviewPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.warning,
  },
  inputNeedsReview: {
    borderColor: COLORS.warning,
    borderWidth: 1.5,
    backgroundColor: "rgba(245, 158, 11, 0.06)",
  },
});
