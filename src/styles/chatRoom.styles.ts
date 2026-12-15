import { StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

export const chatRoomStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },

  // Deep Plum Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accentPurple,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  headerAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
  },
  headerAvatarInitials: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.primary,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.textLight,
    letterSpacing: -0.2,
  },
  headerMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  headerRole: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#CFC7D8",
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.textMuted,
  },
  liveDotConnected: {
    backgroundColor: COLORS.success,
  },
  liveDotConnecting: {
    backgroundColor: COLORS.warning,
  },

  // Linked Context Bar (SOS Job or Marketplace Part)
  contextBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.cardWhite,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: 10,
  },
  contextLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  contextIconBox: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  contextTextWrap: {
    flex: 1,
  },
  contextTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  contextSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  contextLinkPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.softPurple,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  contextLinkText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.accentPurple,
  },

  // Messages Feed
  messagesList: {
    paddingHorizontal: SPACING.md,
    paddingTop: 14,
    paddingBottom: 14,
    flexGrow: 1,
  },
  loadMoreBtn: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.cardWhite,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 14,
  },
  loadMoreText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.accentPurple,
  },
  emptyChatWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: SPACING.lg,
  },
  emptyChatText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },

  // Message Bubbles
  msgRow: {
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  msgRowMine: {
    justifyContent: "flex-end",
  },
  msgRowTheirs: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: COLORS.darkBg,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: COLORS.cardWhite,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bubbleFailed: {
    borderWidth: 1.5,
    borderColor: COLORS.danger,
  },
  bubbleTextMine: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  bubbleTextTheirs: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
  },
  attachmentThumbWrap: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "rgba(0,0,0,0.08)",
    marginBottom: 6,
  },
  attachmentThumbOnly: {
    marginBottom: 2,
  },
  attachmentThumb: {
    width: 210,
    height: 165,
    borderRadius: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
    marginTop: 4,
  },
  metaTimeMine: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: "#BFB5C9",
  },
  metaTimeTheirs: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
    alignSelf: "flex-end",
    backgroundColor: "rgba(244, 67, 54, 0.16)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  retryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: "#FFB4AB",
  },

  // Pending Attachment Preview Strip
  pendingStrip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardWhite,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 10,
  },
  pendingThumb: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCanvas,
  },
  pendingInfo: {
    flex: 1,
  },
  pendingTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  pendingHint: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  pendingRemoveBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.bgCanvas,
    alignItems: "center",
    justifyContent: "center",
  },

  // Composer Bar
  composerWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: COLORS.cardWhite,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 8,
  },
  mediaBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.softPurple,
    alignItems: "center",
    justifyContent: "center",
  },
  inputBox: {
    flex: 1,
    minHeight: 40,
    maxHeight: 110,
    backgroundColor: COLORS.bgLight,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },

  // Locked Banner
  lockedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.bgCanvas,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  lockedBannerText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textMuted,
    flex: 1,
    textAlign: "center",
  },

  // Loading & Error
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  centerStateText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 10,
    textAlign: "center",
  },
  reloadBtn: {
    marginTop: 14,
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  reloadBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.primary,
  },

  // Fullscreen Image Lightbox Modal
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 10, 22, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  lightboxCloseBtn: {
    position: "absolute",
    top: 52,
    right: 20,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  lightboxImage: {
    width: "94%",
    height: "78%",
  },
});
