import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const myListingsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    backgroundColor: COLORS.bgLight,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    color: COLORS.textDark,
  },
  postBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.darkBg,
  },
  postBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.primary,
  },

  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 40,
  },

  // Quota & Upgrade Card
  quotaCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  quotaTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  quotaTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.primary,
  },
  quotaBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  quotaBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.textLight,
  },
  quotaBarTrack: {
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    overflow: "hidden",
    marginBottom: 8,
  },
  quotaBarFill: {
    height: "100%",
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  quotaHint: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#D4CCDF",
    lineHeight: 17,
  },

  // Status Filter Tabs
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: SPACING.md,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  filterPillActive: {
    backgroundColor: COLORS.accentPurple,
    borderColor: COLORS.accentPurple,
  },
  filterPillText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  filterPillTextActive: {
    color: COLORS.textLight,
  },

  // Listing Cards
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 12,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: "row",
    gap: 12,
  },
  thumbBox: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  cardInfo: {
    flex: 1,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  statusPillLive: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  statusPillSold: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  statusTextLive: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.success,
    textTransform: "uppercase",
  },
  statusTextSold: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  swapMiniPill: {
    backgroundColor: "#FFF3B0",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  swapMiniText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.darkBg,
  },
  partName: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
  },
  partPrice: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.accentPurple,
    marginTop: 2,
  },
  partMeta: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Action Row
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  actionBtnPrimary: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  actionBtnPrimaryText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  actionBtnOutline: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  actionBtnOutlineText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  actionBtnDanger: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(244, 67, 54, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Empty & Loading
  centerBox: {
    paddingVertical: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.xl,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    marginTop: 10,
  },
  emptySub: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 19,
  },
  emptyCta: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 22,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.darkBg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  emptyCtaText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.primary,
  },
});
