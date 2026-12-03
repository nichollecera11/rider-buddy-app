import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: COLORS.textLight,
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    letterSpacing: -0.4,
  },
  subtitle: {
    color: "#CFC7D8",
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  statusPillApproved: {
    backgroundColor: "rgba(32, 165, 115, 0.2)",
  },
  statusPillPending: {
    backgroundColor: "rgba(255, 214, 41, 0.18)",
  },
  statusPillRejected: {
    backgroundColor: "rgba(244, 67, 54, 0.2)",
  },
  statusPillText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: -0.1,
  },
  statusTextApproved: {
    color: "#52E0A8",
  },
  statusTextPending: {
    color: COLORS.primary,
  },
  statusTextRejected: {
    color: "#FF8A80",
  },
  reasonBox: {
    backgroundColor: "rgba(244, 67, 54, 0.14)",
    borderRadius: RADIUS.md,
    padding: 10,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(244, 67, 54, 0.3)",
  },
  reasonLabel: {
    color: "#FF8A80",
    fontFamily: FONTS.bold,
    fontSize: 11,
    marginBottom: 2,
  },
  reasonText: {
    color: COLORS.textLight,
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  actionBtn: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnSecondary: {
    backgroundColor: COLORS.accentPurple,
  },
  actionBtnDisabled: {
    opacity: 0.65,
  },
  actionBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    letterSpacing: -0.2,
  },
  actionBtnTextLight: {
    color: COLORS.textLight,
  },
});
