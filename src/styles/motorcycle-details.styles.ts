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
  // Service History Header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: SPACING.lg,
    marginBottom: 12,
  },

  sectionTitleGroup: {
    flex: 1,
    minWidth: 0,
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
  // Vehicle Management Actions
  actionsSection: {
    marginTop: SPACING.lg,
  },

  actionsCard: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    marginTop: 10,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    gap: 12,
  },

  actionRowPressed: {
    backgroundColor: "#F8F6F1",
  },

  actionRowDisabled: {
    opacity: 0.55,
  },

  actionDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: SPACING.md,
  },

  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryActionIconBox: {
    backgroundColor: "#FFF3B0",
  },

  archiveActionIconBox: {
    backgroundColor: "rgba(220, 38, 38, 0.10)",
  },

  actionTextGroup: {
    flex: 1,
  },

  actionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.textDark,
  },

  archiveActionTitle: {
    color: COLORS.danger,
  },

  actionSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  bikeOfficialSub: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 2,
  },

  editActionIconBox: {
    backgroundColor: COLORS.softPurple,
  },

  restoreActionIconBox: {
    backgroundColor: "rgba(32, 165, 115, 0.14)",
  },

  // Edit Motorcycle Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(22, 12, 32, 0.55)",
    justifyContent: "flex-end",
  },

  modalSheet: {
    backgroundColor: COLORS.cardWhite,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.borderLight,
    alignSelf: "center",
    marginBottom: SPACING.md,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  modalTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.textDark,
  },

  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    alignItems: "center",
    justifyContent: "center",
  },

  modalHintBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 6,
    marginBottom: SPACING.md,
  },

  modalHintText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.accentPurple,
    lineHeight: 17,
  },

  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
    marginTop: 10,
  },

  fieldInput: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textDark,
  },

  modalFooterRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: SPACING.lg,
  },

  modalCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },

  modalCancelText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textMuted,
  },

  modalSaveBtn: {
    flex: 1.4,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  modalSaveBtnDisabled: {
    opacity: 0.6,
  },

  modalSaveText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.darkBg,
  },
});
