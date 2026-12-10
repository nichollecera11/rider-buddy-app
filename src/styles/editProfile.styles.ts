import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  flex: {
    flex: 1,
  },

  // Top Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: COLORS.bgLight,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 12,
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
  headerTextGroup: {
    flex: 1,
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

  // Segmented Tabs
  tabBar: {
    flexDirection: "row",
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    padding: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  tabBtnActive: {
    backgroundColor: COLORS.darkBg,
  },
  tabText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  tabTextActive: {
    color: COLORS.primary,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 48,
  },

  // Avatar Card
  avatarCard: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  avatarFrame: {
    width: 96,
    height: 96,
    borderRadius: RADIUS.full,
    backgroundColor: "#FFF3B0",
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 12,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarInitials: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 32,
  },
  avatarHint: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    marginBottom: 12,
    textAlign: "center",
  },
  avatarActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  avatarBtnPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  avatarBtnPrimaryText: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  avatarBtnSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  avatarBtnSecondaryText: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  avatarBtnDanger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
  },
  avatarBtnDangerText: {
    color: COLORS.danger,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },

  // Form Card
  card: {
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginBottom: 4,
  },
  cardSubtitle: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  inputMultiline: {
    minHeight: 84,
    textAlignVertical: "top",
  },
  inputReadonly: {
    opacity: 0.65,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    marginTop: 5,
  },
  helperText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 11,
    marginTop: 4,
  },

  // Primary CTA Button
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
  },

  // Status Banners (Verification Tab)
  statusCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  statusApproved: {
    backgroundColor: COLORS.successBg,
    borderColor: "rgba(34, 197, 94, 0.35)",
  },
  statusPending: {
    backgroundColor: "rgba(255, 152, 0, 0.12)",
    borderColor: "rgba(255, 152, 0, 0.35)",
  },
  statusRejected: {
    backgroundColor: "rgba(244, 67, 54, 0.1)",
    borderColor: "rgba(244, 67, 54, 0.35)",
  },
  statusNone: {
    backgroundColor: COLORS.softPurple,
    borderColor: "rgba(107, 33, 168, 0.25)",
  },
  statusTextWrap: {
    flex: 1,
  },
  statusTitle: {
    color: COLORS.textDark,
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    marginBottom: 3,
  },
  statusBody: {
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 18,
  },
  rejectionReasonBox: {
    marginTop: 8,
    backgroundColor: COLORS.cardWhite,
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(244, 67, 54, 0.25)",
  },
  rejectionReasonLabel: {
    color: COLORS.danger,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    marginBottom: 2,
  },
  rejectionReasonText: {
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
  },

  // ID Type Chips & Security Checkpoints
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  idChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  idChipActive: {
    backgroundColor: COLORS.darkBg,
    borderColor: COLORS.darkBg,
  },
  idChipText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  idChipTextActive: {
    color: COLORS.primary,
  },
  checkpointBox: {
    backgroundColor: COLORS.bgLight,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 12,
    gap: 6,
  },
  checkpointTitle: {
    color: COLORS.accentPurple,
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  checkpointRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  checkpointText: {
    flex: 1,
    color: COLORS.textDark,
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  attestationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderColor: "rgba(107, 33, 168, 0.2)",
  },
  attestationText: {
    flex: 1,
    color: COLORS.textDark,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    lineHeight: 17,
  },
});
