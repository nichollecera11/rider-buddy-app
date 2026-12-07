import { Platform, StyleSheet } from "react-native";
import { COLORS, FONTS, RADIUS } from "../constants/theme";

export const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    zIndex: 50,
  },
  pillContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.accentPurple,
    ...Platform.select({
      ios: {
        shadowColor: "#14071E",
        shadowOpacity: 0.24,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 12,
      },
    }),
  },
  tabItem: {
    height: 44,
    minWidth: 44,
    borderRadius: RADIUS.full,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  tabItemActive: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    gap: 6,
  },
  tabItemSosActive: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 14,
    gap: 6,
  },
  tabLabel: {
    color: COLORS.darkBg,
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    letterSpacing: -0.2,
  },
  tabLabelLight: {
    color: COLORS.textLight,
  },
});
