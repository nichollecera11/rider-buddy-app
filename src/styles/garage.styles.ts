import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const garageStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  scrollContent: {
    paddingHorizontal: SPACING.four,
    paddingTop: SPACING.md,
    paddingBottom: 116,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: SPACING.four,
    gap: SPACING.three,
  },

  headerTextGroup: {
    flex: 1,
  },

  headerEyebrow: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    color: COLORS.textDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },

  headerSubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    marginTop: SPACING.xs,
  },

  fleetCountPill: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginTop: 4,
  },

  fleetCountPillText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.4,
  },

  // Section Header
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.four,
    marginBottom: SPACING.three,
  },

  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    letterSpacing: -0.3,
  },

  bikeCount: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.accentPurple,
    letterSpacing: 0.4,
  },

  // Primary Motorcycle Hero Card
  bikeHeaderCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.four,
    marginBottom: SPACING.three,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },

  primaryCardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  primaryBadgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 215, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  primaryBikeLabel: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.9,
  },

  primaryIconCircle: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  bikeName: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: -0.4,
  },

  plateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },

  bikeDetails: {
    color: "#CFC7D8",
    fontFamily: FONTS.semiBold,
    fontSize: 13,
  },

  bikeMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: SPACING.two,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  bikeMetaText: {
    color: COLORS.textLight,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
  },

  // Other & Archived Motorcycle Cards
  bikeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.four,
    marginBottom: SPACING.three,
    gap: SPACING.three,
  },

  archivedBikeCard: {
    opacity: 0.85,
  },

  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },

  bikeCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: SPACING.three,
  },

  bikeIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },

  archivedIconBox: {
    backgroundColor: "#EFECE6",
  },

  bikeCardInfo: {
    flex: 1,
  },

  bikeCardName: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    letterSpacing: -0.2,
  },

  bikeCardDetails: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
  },

  bikeCardRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  mainBadge: {
    backgroundColor: "#FFF3B0",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  mainBadgeText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  archivedBadge: {
    backgroundColor: "#EFECE6",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  archivedBadgeText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    letterSpacing: 0.5,
  },

  // Register Button
  registerButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 52,
    paddingHorizontal: SPACING.four,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: SPACING.two,
  },

  registerButtonText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    letterSpacing: -0.2,
  },

  // Empty State
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.six,
    alignItems: "center",
    marginBottom: SPACING.three,
  },

  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    textAlign: "center",
    marginTop: SPACING.md,
  },

  emptyText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: SPACING.xs,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    flex: 1,
  },

  menuBtn: {
    paddingTop: 4,
    paddingRight: 4,
  },
  // LTO Status Pills
  ltoHeroPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },

  ltoHeroPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.2,
  },

  ltoCardPillRow: {
    flexDirection: "row",
    marginTop: 6,
  },

  ltoCardPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },

  ltoCardPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
