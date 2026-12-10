import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  // Top Header Bar (matches Dashboard & SOS)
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
  modePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  modePillDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.accentPurple,
  },
  modePillText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 110,
  },

  // User Identity Card
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
  },
  avatarBox: {
    width: 62,
    height: 62,
    borderRadius: RADIUS.full,
    backgroundColor: "#FFF3B0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
    overflow: "hidden",
  },
  avatarInitials: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    letterSpacing: -0.3,
  },
  userEmail: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    color: COLORS.success,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },

  // Section Header
  sectionEyebrow: {
    color: COLORS.textMuted,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  sectionTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    letterSpacing: -0.3,
    marginBottom: 12,
  },

  // Grouped Settings Card
  menuGroup: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBoxPurple: {
    backgroundColor: COLORS.softPurple,
  },
  iconBoxGreen: {
    backgroundColor: COLORS.successBg,
  },
  iconBoxGold: {
    backgroundColor: "#FFF3B0",
  },
  iconBoxAmber: {
    backgroundColor: "rgba(255, 152, 0, 0.14)",
  },
  menuTextGroup: {
    flex: 1,
  },
  menuText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 14,
    letterSpacing: -0.2,
  },
  menuSubtext: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
  },
  soonPill: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginRight: 6,
  },
  soonPillText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  menuRight: {
    flexDirection: "row",
    alignItems: "center",
  },

  // Logout Button
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(244, 67, 54, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(244, 67, 54, 0.3)",
    borderRadius: RADIUS.full,
    height: 50,
    marginBottom: SPACING.md,
  },
  logoutBtnText: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    letterSpacing: 0.4,
  },

  versionText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    textAlign: "center",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  userMetaLine: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
  },
  badgePending: {
    backgroundColor: "rgba(255, 152, 0, 0.14)",
  },
  badgeTextPending: {
    color: COLORS.warning,
  },
  badgeRejected: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
  },
  badgeTextRejected: {
    color: COLORS.danger,
  },
  badgeUnverified: {
    backgroundColor: COLORS.softPurple,
  },
  badgeTextUnverified: {
    color: COLORS.accentPurple,
  },
  editProfileBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  verifyPromptBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: 13,
    marginBottom: SPACING.md,
    gap: 10,
  },
  verifyPromptLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  verifyPromptTitle: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  verifyPromptSubtitle: {
    color: COLORS.textLight,
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 1,
  },
});
