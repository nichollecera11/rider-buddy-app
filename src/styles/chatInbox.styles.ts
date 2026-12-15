import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  // Top Messenger Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    backgroundColor: COLORS.bgLight,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.textMuted,
  },
  statusDotLive: {
    backgroundColor: COLORS.success,
  },
  statusText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 11,
  },

  // Search & Filter Bar
  searchWrap: {
    paddingHorizontal: SPACING.md,
    paddingTop: 12,
    paddingBottom: 8,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 14,
    paddingVertical: 0,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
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

  // Conversation Rows
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 112,
    gap: 8,
  },
  threadCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 12,
  },
  threadCardUnread: {
    backgroundColor: "#FDFBFF",
    borderColor: COLORS.accentPurple,
  },
  avatarWrap: {
    position: "relative",
    width: 54,
    height: 54,
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.softPurple,
  },
  avatarFallback: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.darkBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    color: COLORS.primary,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
  },
  typeBadgeDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.cardWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  typeBadgeShop: {
    backgroundColor: COLORS.accentPurple,
  },

  threadBody: {
    flex: 1,
    gap: 3,
  },
  threadTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  participantName: {
    flex: 1,
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  participantNameUnread: {
    fontFamily: FONTS.extraBold,
  },
  timeLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 11,
  },
  timeLabelUnread: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
  },
  contextLine: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 1,
  },
  previewText: {
    flex: 1,
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  previewTextUnread: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
  },
  unreadPill: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: COLORS.accentPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadPillText: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },
  lockedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  lockedTagText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 10,
  },

  // Empty State
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: 64,
    gap: 10,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    textAlign: "center",
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
});
