import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const motorcycleDetailsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 12,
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

  backPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingRight: 10,
  },

  backText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.accentPurple,
  },

  archivedPill: {
    backgroundColor: "rgba(255, 152, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  archivedPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.warning,
    letterSpacing: 0.6,
  },

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 60,
  },

  // Hero Motorcycle Card
  heroCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },

  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  heroEyebrowPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 215, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  heroEyebrowText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.primary,
    letterSpacing: 0.9,
  },

  primaryTag: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  primaryTagText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.darkBg,
    letterSpacing: 0.5,
  },

  bikeTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.textLight,
    letterSpacing: -0.5,
  },

  plateBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },

  plateText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: "#CFC7D8",
  },

  specDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: SPACING.md,
  },

  specRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },

  specLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: "#BDB5C5",
    flex: 1,
  },

  specValue: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textLight,
    flex: 1,
    textAlign: "right",
  },

  // Service History Header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SPACING.lg,
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.textDark,
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  recordCountPill: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  recordCountText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.accentPurple,
  },

  // Empty Service History
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.lg,
    alignItems: "center",
  },

  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    marginTop: 12,
  },

  emptyText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 5,
  },

  // Service Log Card
  logCard: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: 12,
  },

  logTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  logServiceType: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    flex: 1,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(32, 165, 115, 0.14)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  unverifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 152, 0, 0.14)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  verifiedBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.success,
    letterSpacing: 0.4,
  },

  unverifiedBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.warning,
    letterSpacing: 0.4,
  },

  logMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },

  logMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  logMetaText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  logDescription: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textDark,
    lineHeight: 19,
    marginTop: 10,
  },

  logFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },

  logMechanicText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textMuted,
    flex: 1,
  },

  logCostPill: {
    backgroundColor: "#FFF8D9",
    borderWidth: 1,
    borderColor: "#F2D55C",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },

  logCostText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
});
