import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  // Header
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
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
  headerEyebrow: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  headerTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 19,
    letterSpacing: -0.4,
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  markAllBtnDisabled: {
    opacity: 0.45,
  },
  markAllText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
  },

  // Filter Pills
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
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

  // List & Cards
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 36,
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
  },
  cardUnread: {
    borderColor: COLORS.accentPurple,
    backgroundColor: "#FAF7FC",
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.softPurple,
  },
  iconBoxEmergency: {
    backgroundColor: "rgba(244, 67, 54, 0.12)",
  },
  iconBoxKyc: {
    backgroundColor: COLORS.successBg,
  },
  cardBody: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },
  categoryTag: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: COLORS.accentPurple,
  },
  categoryTagEmergency: {
    color: COLORS.danger,
  },
  categoryTagKyc: {
    color: COLORS.success,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.semiBold,
    fontSize: 11,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  cardTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    letterSpacing: -0.2,
    marginBottom: 3,
  },
  cardMessage: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  actionText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },

  // Empty & Loading
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl,
    paddingTop: 72,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    marginBottom: 6,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
});
