import { Platform, StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  // Top Interactive Map Stage (Maxim-inspired Command Radar)
  mapSection: {
    flex: 0.5,
    position: "relative",
    backgroundColor: COLORS.softPurple,
  },
  mapSectionExpanded: {
    flex: 0.78,
  },

  // Floating Command Header
  floatingTopBar: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    zIndex: 20,
  },
  floatingIconBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...Platform.select({
      ios: {
        shadowColor: "#18161B",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  onlineTogglePill: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowColor: "#18161B",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  onlineTogglePillActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.success,
  },
  onlineTogglePillOffline: {
    backgroundColor: COLORS.cardWhite,
    borderColor: COLORS.borderLight,
  },
  onlineToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    paddingRight: 6,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  statusDotOnline: {
    backgroundColor: COLORS.success,
  },
  statusDotOffline: {
    backgroundColor: "#A69BB2",
  },
  onlineToggleTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    letterSpacing: -0.2,
  },
  onlineToggleTitleActive: {
    color: COLORS.textLight,
  },
  onlineToggleTitleOffline: {
    color: COLORS.textDark,
  },
  onlineToggleSub: {
    fontFamily: FONTS.medium,
    fontSize: 10,
  },
  onlineToggleSubActive: {
    color: "#52E0A8",
  },
  onlineToggleSubOffline: {
    color: COLORS.textMuted,
  },
  onlineSwitchChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  onlineSwitchChipActive: {
    backgroundColor: "rgba(82, 224, 168, 0.18)",
  },
  onlineSwitchChipOffline: {
    backgroundColor: COLORS.primary,
  },
  onlineSwitchChipText: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  onlineSwitchChipTextActive: {
    color: "#52E0A8",
  },
  onlineSwitchChipTextOffline: {
    color: COLORS.darkBg,
  },

  walletPill: {
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    ...Platform.select({
      ios: {
        shadowColor: "#18161B",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  walletPillText: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },

  // Selected Rider Pin Floating Preview Toast
  selectedJobToast: {
    position: "absolute",
    left: SPACING.md,
    right: SPACING.md,
    bottom: 72,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 18,
    ...Platform.select({
      ios: {
        shadowColor: "#18161B",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  selectedJobToastInfo: {
    flex: 1,
  },
  selectedJobToastTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  toastTypeBadgeSos: {
    backgroundColor: "rgba(244, 67, 54, 0.22)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  toastTypeTextSos: {
    color: "#FF7B72",
    fontFamily: FONTS.extraBold,
    fontSize: 9,
  },
  toastTypeBadgeStd: {
    backgroundColor: "rgba(255, 214, 41, 0.18)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  toastTypeTextStd: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 9,
  },
  selectedJobToastName: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  selectedJobToastMeta: {
    color: "#CFC7D8",
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 2,
  },
  toastNavBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  toastPrimaryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  toastPrimaryBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 12,
  },
  toastCloseBtn: {
    padding: 4,
  },

  // Bottom Map Overlay Badges
  mapBottomOverlay: {
    position: "absolute",
    left: SPACING.md,
    right: 68,
    bottom: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 15,
  },
  radarBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(24, 22, 27, 0.88)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  radarDotActive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  radarDotIdle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  radarBadgeText: {
    color: COLORS.textLight,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  expandMapBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },

  // Curved Bottom Command Sheet
  sheetContainer: {
    flex: 0.5,
    backgroundColor: COLORS.bgLight,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    marginTop: -18,
    paddingTop: 6,
    borderTopWidth: 1,
    borderColor: COLORS.borderLight,
    ...Platform.select({
      ios: {
        shadowColor: "#18161B",
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  sheetContainerCollapsed: {
    flex: 0.22,
  },
  sheetHandleWrap: {
    alignItems: "center",
    paddingVertical: 8,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D5CEDD",
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: 4,
    paddingBottom: SPACING.xl,
  },

  // Section Headers
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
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
    fontSize: 17,
    letterSpacing: -0.4,
    marginTop: 1,
  },
  sectionLink: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },

  // Active Consultation Card
  activeCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.accentPurple,
    marginBottom: SPACING.md,
  },
  activeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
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
    fontSize: 12,
    marginTop: 2,
  },
  activeIssue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  activeLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  activeLocationText: {
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    flex: 1,
  },
  activeActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  navSecondaryBtn: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  navSecondaryText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },
  activeActionBtn: {
    flex: 1,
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

  // Pending Radar Queue Cards
  pendingCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
  },
  pendingCardSelected: {
    borderColor: COLORS.accentPurple,
    borderWidth: 1.5,
    backgroundColor: "#FDFAFF",
  },
  pendingTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  distanceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF8D9",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  distanceChipText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  pendingFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 8,
  },
  pendingFeeText: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
  },
  pendingAcceptBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    height: 36,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pendingAcceptText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 13,
  },

  // Compact 4-Column KPI Strip
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: SPACING.md,
  },
  statMiniCard: {
    flex: 1,
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  statMiniCardHighlight: {
    backgroundColor: "#FFF8D9",
    borderColor: "#F2D55C",
  },
  statMiniValue: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    letterSpacing: -0.5,
  },
  statMiniLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 10,
    marginTop: 2,
    textAlign: "center",
  },

  // Empty & Loading states
  emptyCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    marginTop: 8,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 17,
  },
  loadingCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },
  bellDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.danger,
    borderWidth: 1.5,
    borderColor: COLORS.cardWhite,
  },
});
