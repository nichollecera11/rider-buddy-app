import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: COLORS.bgLight,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  menuBtn: {
    padding: 6,
  },
  headerEyebrow: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  headerTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    letterSpacing: -0.4,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl + 16,
  },
  loadingCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },

  // Hero Balance Card
  heroCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  heroEyebrow: {
    color: "#CFC7D8",
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  statusBadgeOk: {
    backgroundColor: "rgba(32, 165, 115, 0.22)",
  },
  statusBadgeLow: {
    backgroundColor: "rgba(244, 67, 54, 0.22)",
  },
  statusBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  statusBadgeTextOk: {
    color: "#52E0A8",
  },
  statusBadgeTextLow: {
    color: "#FF8A80",
  },
  balanceValue: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 34,
    letterSpacing: -1,
  },
  heroSubtext: {
    color: "#D3CADC",
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  heroStatsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.12)",
  },
  heroStatItem: {
    flex: 1,
  },
  heroStatLabel: {
    color: "#A69BB2",
    fontFamily: FONTS.semiBold,
    fontSize: 11,
  },
  heroStatValue: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginTop: 2,
  },
  topupCtaBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  topupCtaText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },

  // Alert Banners
  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "rgba(244, 67, 54, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(244, 67, 54, 0.3)",
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  warningTitle: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  warningText: {
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },

  // Segmented Tabs (Ledger vs Top-Up Requests)
  segmentRow: {
    flexDirection: "row",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.full,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentBtnActive: {
    backgroundColor: COLORS.darkBg,
  },
  segmentText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  segmentTextActive: {
    color: COLORS.primary,
  },

  // List Cards
  listCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: "hidden",
    marginBottom: SPACING.lg,
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 12,
  },
  rowItemLast: {
    borderBottomWidth: 0,
  },
  rowIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  rowIconCredit: {
    backgroundColor: COLORS.successBg,
  },
  rowIconDebit: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
  },
  rowIconPending: {
    backgroundColor: COLORS.softPurple,
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  rowMeta: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
  },
  rowRejection: {
    color: COLORS.danger,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    marginTop: 4,
  },
  rowRight: {
    alignItems: "flex-end",
  },
  amountCredit: {
    color: COLORS.success,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  amountDebit: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  balanceAfterText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 2,
  },
  pillPending: {
    backgroundColor: "#FFF4D6",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginTop: 4,
  },
  pillPendingText: {
    color: "#B87A00",
    fontFamily: FONTS.bold,
    fontSize: 10,
    textTransform: "uppercase",
  },
  pillApproved: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginTop: 4,
  },
  pillApprovedText: {
    color: COLORS.success,
    fontFamily: FONTS.bold,
    fontSize: 10,
    textTransform: "uppercase",
  },
  pillRejected: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginTop: 4,
  },
  pillRejectedText: {
    color: COLORS.danger,
    fontFamily: FONTS.bold,
    fontSize: 10,
    textTransform: "uppercase",
  },

  // Empty State
  emptyBox: {
    padding: SPACING.xl,
    alignItems: "center",
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginTop: 8,
  },
  emptySubtext: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },

  // Top-Up Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(18, 9, 26, 0.65)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.bgLight,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: "90%",
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  modalTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    letterSpacing: -0.4,
  },
  gcashBox: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  gcashLabel: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  gcashNumber: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    marginTop: 4,
  },
  gcashHint: {
    color: "#CFC7D8",
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  fieldLabel: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginBottom: 6,
    marginTop: 8,
  },
  quickAmountRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  quickChip: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  quickChipActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  quickChipText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  quickChipTextActive: {
    color: COLORS.primary,
  },
  input: {
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 48,
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
  },
  receiptPickerBtn: {
    marginTop: 6,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.accentPurple,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardWhite,
    padding: SPACING.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  receiptPickerText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  receiptPreview: {
    width: "100%",
    height: 160,
    borderRadius: RADIUS.md,
    resizeMode: "cover",
  },
  submitBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.darkBg,
    height: 50,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
  },
});
