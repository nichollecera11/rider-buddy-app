import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const partDetailStyles = StyleSheet.create({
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
    fontSize: 17,
    color: COLORS.textDark,
  },
  headerSpacer: {
    width: 38,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 120,
  },

  // Hero Visual Card
  heroVisual: {
    height: 190,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.darkBg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroPlaceholderInner: {
    alignItems: "center",
    gap: 8,
  },
  heroPlaceholderText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: "#CFC7D8",
  },

  // Info Card
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  purplePill: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  purplePillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  greenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  greenPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    color: COLORS.success,
  },
  partTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 21,
    color: COLORS.textDark,
    letterSpacing: -0.4,
    lineHeight: 27,
  },
  skuText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  priceStockRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  priceText: {
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    color: COLORS.textDark,
    letterSpacing: -0.6,
  },
  stockPill: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  stockPillOut: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
  },
  stockText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.success,
  },
  stockTextOut: {
    color: COLORS.danger,
  },
  descriptionText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 21,
    marginTop: 12,
  },

  // Section Headings inside Cards
  cardTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
    marginBottom: 8,
  },
  compatSummary: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.accentPurple,
    lineHeight: 19,
    marginBottom: 8,
  },
  ruleChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  ruleChip: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  ruleChipText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.textDark,
  },

  // Partner Shop Info
  shopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  shopIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  shopInfo: {
    flex: 1,
  },
  shopName: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
  },
  shopAddress: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Fulfillment & Quantity Controls
  fulfillmentRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  fulfillmentOption: {
    flex: 1,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgLight,
    padding: 12,
  },
  fulfillmentOptionActive: {
    borderColor: COLORS.accentPurple,
    backgroundColor: COLORS.softPurple,
  },
  fulfillmentTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
    marginTop: 6,
  },
  fulfillmentSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 15,
  },

  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  qtyLabel: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textDark,
  },
  stepperBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textDark,
    minWidth: 22,
    textAlign: "center",
  },

  bikeSelectWrap: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
    marginBottom: 8,
  },
  bikePillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  bikePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgLight,
  },
  bikePillActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  bikePillText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  bikePillTextActive: {
    color: COLORS.primary,
  },
  notesInput: {
    marginTop: 12,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 68,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textDark,
    textAlignVertical: "top",
  },

  // Sticky Bottom Checkout Bar
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.cardWhite,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  totalLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: "uppercase",
  },
  totalValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.textDark,
    letterSpacing: -0.4,
  },
  checkoutBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.darkBg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  checkoutBtnDisabled: {
    opacity: 0.5,
  },
  checkoutBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.primary,
  },
});
