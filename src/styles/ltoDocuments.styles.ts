import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const ltoDocsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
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
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
  },
  backBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.accentPurple,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 48,
  },
  headerEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.textDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  headerSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: SPACING.md,
    lineHeight: 19,
  },

  // Summary Strip
  summaryCard: {
    flexDirection: "row",
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    paddingVertical: 14,
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  summaryCol: {
    flex: 1,
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
    marginVertical: 4,
  },
  summaryValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.textLight,
  },
  summaryValueSuccess: {
    color: "#52E0A8",
  },
  summaryValueWarn: {
    color: COLORS.primary,
  },
  summaryLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: "#CFC7D8",
    marginTop: 2,
  },

  // Per-Bike Wrapper
  bikeSection: {
    marginBottom: SPACING.sm,
  },
  bikeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  bikeTitleGroup: {
    flex: 1,
    paddingRight: 10,
  },
  bikeName: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
  },
  bikeMeta: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  openBikeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
  },
  openBikeBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.accentPurple,
  },

  // States
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  loadingText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 10,
  },
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.lg,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
  },
  emptyText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  emptyActionBtn: {
    marginTop: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    height: 44,
    borderRadius: RADIUS.full,
  },
  emptyActionText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.darkBg,
  },
});
