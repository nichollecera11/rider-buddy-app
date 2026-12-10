import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const securityStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  flex: {
    flex: 1,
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
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
  },
  backBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.accentPurple,
  },
  topBarTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(32, 165, 115, 0.12)",
  },
  topBarTagText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.success,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 48,
  },
  headerEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.textDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  headerSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: SPACING.md,
    lineHeight: 19,
  },

  // Hero Banner
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    gap: 12,
  },
  heroIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextGroup: {
    flex: 1,
  },
  heroTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textLight,
    letterSpacing: -0.2,
  },
  heroEmail: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#CFC7D8",
    marginTop: 2,
  },

  // Form & Session Cards
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardEyebrow: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: COLORS.accentPurple,
    textTransform: "uppercase",
  },
  cardTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.textDark,
    letterSpacing: -0.3,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  cardDescription: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },

  // Inputs
  fieldGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textDark,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bgLight,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  inputWrapperError: {
    borderColor: COLORS.danger,
    backgroundColor: "rgba(244, 67, 54, 0.04)",
  },
  input: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 5,
  },

  // Password Requirements Checklist
  checklistBox: {
    backgroundColor: COLORS.bgLight,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 8,
    marginBottom: SPACING.md,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  checkTextPass: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
  },

  // Switch Row
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.softPurple,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    gap: 12,
  },
  switchTextGroup: {
    flex: 1,
  },
  switchTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  switchSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },

  // Buttons
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnDisabled: {
    opacity: 0.55,
  },
  primaryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.darkBg,
    letterSpacing: -0.1,
  },
  secondaryBtn: {
    backgroundColor: "rgba(244, 67, 54, 0.08)",
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADIUS.full,
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.danger,
  },
});
