import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const sheetStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(24, 10, 34, 0.58)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: COLORS.bgLight,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: "82%",
    paddingBottom: 24,
    overflow: "hidden",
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

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerInfo: {
    flex: 1,
    marginRight: 12,
  },
  eyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.textDark,
    marginTop: 2,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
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

  // Summary Banner
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.darkBg,
    marginHorizontal: SPACING.md,
    marginTop: 14,
    marginBottom: 8,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
  },
  summaryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  scoreBig: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
    color: COLORS.primary,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  countLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    marginTop: 4,
  },
  verifiedChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,214,41,0.16)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  verifiedChipText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.primary,
  },

  // Review List
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: 8,
    paddingBottom: 20,
  },
  reviewCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    marginBottom: 10,
  },
  reviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  reviewerName: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.textDark,
    flex: 1,
  },
  reviewDate: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  reviewStarsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 6,
  },
  reviewScoreText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.textDark,
    marginLeft: 4,
  },
  reviewHeadline: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.textDark,
    marginTop: 8,
  },
  reviewComment: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginTop: 4,
  },

  // States
  centerState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 42,
    paddingHorizontal: SPACING.lg,
  },
  stateTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
    marginTop: 10,
    textAlign: "center",
  },
  stateText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 19,
  },
  retryBtn: {
    marginTop: 14,
    backgroundColor: COLORS.accentPurple,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  retryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.textLight,
  },
  loadMoreBtn: {
    marginTop: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  loadMoreText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
});
