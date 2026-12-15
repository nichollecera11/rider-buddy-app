import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(24, 22, 27, 0.45)",
  },
  dismissArea: {
    flex: 1,
  },
  drawer: {
    width: "82%",
    maxWidth: 360,
    height: "100%",
    backgroundColor: COLORS.cardWhite,
    paddingTop: 18,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // Profile header row
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    marginBottom: 22,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF3B0",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  profileTextGroup: {
    flex: 1,
  },
  userName: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: -0.3,
  },
  userSubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 3,
  },

  // Navigation groups
  navGroup: {
    marginBottom: 22,
  },
  groupTitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  navItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 12,
    marginBottom: 4,
    borderRadius: RADIUS.md,
  },
  navItemLabel: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    marginLeft: 14,
    flex: 1,
    letterSpacing: -0.2,
  },

  // Bottom Workspace Quick-Toggle Card (inDrive style)
  bottomSection: {
    marginTop: "auto",
    marginBottom: 14,
  },
  modeCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  modeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 214, 41, 0.16)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  modeBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  modeBadgeDotOnline: {
    backgroundColor: COLORS.success,
  },
  modeBadgeText: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  modeCaption: {
    color: "#CFC7D8",
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  switchPillBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  switchPillBtnSecondary: {
    backgroundColor: COLORS.accentPurple,
  },
  switchPillBtnDisabled: {
    opacity: 0.65,
  },
  switchPillText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    letterSpacing: -0.2,
  },
  switchPillTextLight: {
    color: COLORS.textLight,
  },

  // Close footer
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingTop: 12,
  },
  closeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  closeBtnText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginLeft: 8,
  },
  navBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  navBadgeText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
});
