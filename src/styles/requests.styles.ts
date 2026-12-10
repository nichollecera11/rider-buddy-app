import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const requestsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingTop: 12,
    paddingBottom: 6,
    gap: SPACING.sm,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    minWidth: 0,
  },

  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  headerTextGroup: {
    flex: 1,
    minWidth: 0,
  },

  headerEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },

  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    color: COLORS.textDark,
    letterSpacing: -0.4,
    marginTop: 1,
  },

  headerSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    paddingHorizontal: SPACING.md,
    marginBottom: 4,
  },

  countPill: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    flexShrink: 0,
  },

  countPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.accentPurple,
    letterSpacing: 0.4,
  },

  // Filter Tabs
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: 8,
  },

  filterChip: {
    paddingHorizontal: 14,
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

  // List & States
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 116,
    flexGrow: 1,
  },

  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },

  loadingText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 12,
  },

  errorCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.lg,
    alignItems: "center",
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },

  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.danger,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 10,
  },

  retryBtn: {
    marginTop: SPACING.md,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accentPurple,
  },

  retryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textLight,
  },

  // Request Card
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: 12,
  },

  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  cardTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },

  requestId: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    letterSpacing: -0.2,
  },

  typePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
  },

  typePillSos: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
  },

  typePillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },

  typePillTextSos: {
    color: COLORS.danger,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    textTransform: "capitalize",
  },

  issueDescription: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
    marginTop: 10,
  },

  // Assigned Mechanic Box
  mechanicBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
    padding: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },

  mechanicIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },

  mechanicInfo: {
    flex: 1,
  },

  mechanicLabel: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  mechanicName: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.textDark,
    marginTop: 2,
  },

  mechanicMeta: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Card Footer
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  dateText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  detailsLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  detailsLinkText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },

  // Empty State
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.xl,
    alignItems: "center",
    marginTop: SPACING.md,
  },

  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.textDark,
    textAlign: "center",
  },

  emptySubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },

  emptyActionBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  emptyActionBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.darkBg,
  },

  footerRightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  ratePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  ratePillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.darkBg,
  },

  ratedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  ratedPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.accentPurple,
  },
});
