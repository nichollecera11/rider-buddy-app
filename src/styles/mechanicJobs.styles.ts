import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: COLORS.bgLight,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  eyebrow: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: -0.5,
    marginTop: 2,
  },

  // Filter Chips
  filterBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  filterChipTextActive: {
    color: COLORS.primary,
  },

  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  // Job Card
  jobCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  jobCardSos: {
    borderColor: "rgba(244, 67, 54, 0.45)",
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  typePillSos: {
    backgroundColor: "rgba(244, 67, 54, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  typePillStandard: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  typeTextSos: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  typeTextStandard: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  statusPill: {
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  statusText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 11,
    textTransform: "uppercase",
  },
  feeText: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  riderName: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: -0.3,
  },
  bikeLine: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 12,
    marginTop: 2,
  },
  issueText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  locationText: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  acceptBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  detailsBtn: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.full,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  detailsBtnText: {
    color: COLORS.textLight,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  btnDisabled: {
    opacity: 0.65,
  },

  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    paddingHorizontal: SPACING.lg,
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    marginTop: 12,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 19,
  },
  paymentPill: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  paymentPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
});
