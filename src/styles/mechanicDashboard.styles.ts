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
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  ratingText: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  // Availability Hero Card
  statusCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  statusTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  statusPillOnline: {
    backgroundColor: "rgba(32, 165, 115, 0.22)",
  },
  statusPillOffline: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusDotOnline: {
    backgroundColor: COLORS.success,
  },
  statusDotOffline: {
    backgroundColor: "#A69BB2",
  },
  statusPillText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  statusPillTextOnline: {
    color: "#52E0A8",
  },
  statusPillTextOffline: {
    color: "#D3CADC",
  },
  statusTitle: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: -0.6,
    marginBottom: 4,
  },
  statusSubtitle: {
    color: "#CFC7D8",
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  toggleBtn: {
    height: 50,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  toggleBtnGoOnline: {
    backgroundColor: COLORS.primary,
  },
  toggleBtnGoOffline: {
    backgroundColor: COLORS.accentPurple,
  },
  toggleBtnDisabled: {
    opacity: 0.65,
  },
  toggleBtnTextDark: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  toggleBtnTextLight: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    letterSpacing: -0.2,
  },

  // Section Headers
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionEyebrow: {
    color: COLORS.textMuted,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  sectionTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    letterSpacing: -0.4,
    marginTop: 2,
  },
  sectionLink: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },

  // 2x2 Metrics Grid
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: "48%",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  statCardHighlight: {
    backgroundColor: "#FFF8D9",
    borderColor: "#F2D55C",
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    letterSpacing: -0.8,
  },
  statLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    marginTop: 2,
  },

  // Active Consultation Card
  activeCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.accentPurple,
    marginBottom: SPACING.lg,
  },
  activeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sosBadge: {
    backgroundColor: "rgba(244, 67, 54, 0.14)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  sosBadgeText: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  standardBadge: {
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  standardBadgeText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  stageBadge: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  stageBadgeText: {
    color: COLORS.success,
    fontFamily: FONTS.bold,
    fontSize: 11,
    textTransform: "uppercase",
  },
  activeRiderName: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: -0.3,
  },
  activeBikeText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginTop: 2,
  },
  activeIssue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  activeLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  activeLocationText: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    flex: 1,
  },
  activeActionBtn: {
    marginTop: 14,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.full,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  activeActionText: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },

  // Empty & Error states
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginTop: 10,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
  loadingCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },
});
