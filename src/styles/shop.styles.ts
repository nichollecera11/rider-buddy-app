import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const shopStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 116,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },

  headerTextGroup: {
    flex: 1,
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
    fontSize: 26,
    color: COLORS.textDark,
    letterSpacing: -0.5,
    marginTop: 2,
  },

  headerSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  comingSoonPill: {
    backgroundColor: "#FFF3B0",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginTop: 4,
  },

  comingSoonPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.darkBg,
    letterSpacing: 0.6,
  },

  // Hero Card
  heroCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    marginBottom: SPACING.lg,
  },

  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "rgba(255, 215, 0, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: 12,
  },

  heroBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    color: COLORS.primary,
    letterSpacing: 0.8,
  },

  heroTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 21,
    color: COLORS.textLight,
    letterSpacing: -0.4,
    lineHeight: 27,
  },

  heroSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: "#CFC7D8",
    lineHeight: 19,
    marginTop: 8,
  },

  heroPerksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: SPACING.md,
  },

  heroPerkChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },

  heroPerkText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.textLight,
  },

  // Categories Section
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.textDark,
    letterSpacing: -0.3,
  },

  sectionHint: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.accentPurple,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginBottom: SPACING.lg,
  },

  categoryCard: {
    width: "48%",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
  },

  categoryIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  categoryTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.textDark,
    letterSpacing: -0.2,
  },

  categoryNote: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 3,
    lineHeight: 16,
  },

  // Need Parts Now CTA Card
  ctaCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
  },

  ctaTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.textDark,
  },

  ctaSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: 14,
  },

  ctaButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  ctaButtonText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.darkBg,
  },
});
