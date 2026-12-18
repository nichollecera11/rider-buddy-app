import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const sellListingStyles = StyleSheet.create({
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

  // Quota & Info Banner
  quotaBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    marginBottom: SPACING.md,
  },
  quotaTextWrap: {
    flex: 1,
  },
  quotaTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.primary,
  },
  quotaSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },

  // Section Cards
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
    marginBottom: 4,
  },
  cardHint: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 12,
  },

  // Photo Upload Grid (Up to 5 Photos)
  photoStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  photoThumbWrap: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    position: "relative",
  },
  photoThumb: {
    width: "100%",
    height: "100%",
  },
  removePhotoBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(24, 22, 27, 0.82)",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryTag: {
    position: "absolute",
    bottom: 4,
    left: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  primaryTagText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9,
    color: COLORS.darkBg,
  },
  photoActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  photoBtn: {
    flex: 1,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  photoBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },

  // Inputs & Pickers
  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
    marginTop: 12,
    marginBottom: 6,
  },
  fieldLabelFirst: {
    marginTop: 2,
  },
  input: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textDark,
  },
  textArea: {
    height: 92,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  twoColRow: {
    flexDirection: "row",
    gap: 10,
  },
  halfCol: {
    flex: 1,
  },

  // Option Pills (Condition, Type, Category, Brand)
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  chipActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  chipText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  chipTextActive: {
    color: COLORS.primary,
  },

  // Switches
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 10,
    gap: 12,
  },
  switchRowFirst: {
    borderTopWidth: 0,
    marginTop: 2,
    paddingTop: 4,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textDark,
  },
  switchSub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },

  // Sticky Bottom Submit Bar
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
  },
  submitBtn: {
    height: 50,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.darkBg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.55,
  },
  submitBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.primary,
  },
  // Listing Type Selector (Parts & Gear vs Motorcycle)
  typeSegmentRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: SPACING.md,
  },
  typeSegmentCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 46,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
  },
  typeSegmentCardActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  typeSegmentText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  typeSegmentTextActive: {
    color: COLORS.primary,
  },

  // Garage Quick-Fill Strip
  garageFillCard: {
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 12,
    marginBottom: 12,
  },
  garageFillTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.accentPurple,
    marginBottom: 2,
  },
  garageFillSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  // Listing Type Switcher (Parts & Gear vs 2nd-Hand Motorcycle)
  typeSwitchRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: SPACING.md,
  },
  typeSwitchCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
  },
  typeSwitchCardActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  typeSwitchText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  typeSwitchTextActive: {
    color: COLORS.primary,
  },

  // Fill from My Garage Quick-Picker
  garageBox: {
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 12,
    marginBottom: 12,
  },
  garageHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  garageTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.accentPurple,
  },
  garageHint: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textDark,
    marginBottom: 8,
    lineHeight: 16,
  },
  garageChipActive: {
    backgroundColor: COLORS.accentPurple,
    borderColor: COLORS.accentPurple,
  },
  garageChipTextActive: {
    color: COLORS.textLight,
  },
  // Brand Dropdown Trigger & Searchable Bottom Sheet
  brandDropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    height: 46,
    gap: 8,
  },
  brandDropdownText: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textDark,
  },
  brandDropdownPlaceholder: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
  },
  brandModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(18, 9, 26, 0.55)",
    justifyContent: "flex-end",
  },
  brandModalBackdropTap: {
    flex: 1,
  },
  brandModalSheet: {
    backgroundColor: COLORS.bgLight,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: "75%",
    paddingHorizontal: SPACING.md,
    paddingTop: 10,
    paddingBottom: SPACING.lg,
  },
  brandSheetHandle: {
    width: 40,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.borderLight,
    alignSelf: "center",
    marginBottom: 12,
  },
  brandModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  brandModalTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.textDark,
  },
  brandSearchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 14,
    height: 42,
    gap: 8,
    marginBottom: 10,
  },
  brandSearchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
    paddingVertical: 0,
  },
  brandListContent: {
    paddingBottom: 16,
  },
  brandOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 6,
  },
  brandOptionRowActive: {
    backgroundColor: COLORS.softPurple,
    borderColor: COLORS.accentPurple,
  },
  brandOptionText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textDark,
  },
  brandOptionTextActive: {
    color: COLORS.accentPurple,
  },
  brandEmptyText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    paddingVertical: 24,
  },
});
