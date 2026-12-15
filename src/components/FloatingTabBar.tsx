import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Keyboard, Platform, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../constants/theme";
import { useChat } from "../context/ChatContext";
import { styles } from "../styles/floatingTabBar.styles";

type FloatingTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>
>[0];

type TabConfig = {
  label: string;
  href: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
};

const TAB_CONFIG: Record<string, TabConfig> = {
  index: {
    label: "Home",
    href: "/(tabs)",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  shop: {
    label: "Shop",
    href: "/(tabs)/shop",
    activeIcon: "storefront",
    inactiveIcon: "storefront-outline",
  },
  consults: {
    label: "SOS",
    href: "/(tabs)/consults",
    activeIcon: "flash",
    inactiveIcon: "flash-outline",
  },
  messages: {
    label: "Chats",
    href: "/(tabs)/messages",
    activeIcon: "chatbubble-ellipses",
    inactiveIcon: "chatbubble-ellipses-outline",
  },
  profile: {
    label: "Account",
    href: "/(tabs)/profile",
    activeIcon: "person",
    inactiveIcon: "person-outline",
  },
};

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state,
  descriptors,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unreadTotal } = useChat();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) {
    return null;
  }

  const visibleRoutes = state.routes.filter((route) => {
    const options = descriptors?.[route.key]?.options as
      | { href?: string | null }
      | undefined;
    if (options?.href === null) return false;
    return Boolean(TAB_CONFIG[route.name]);
  });

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, 12) }]}
    >
      <View style={styles.pillContainer}>
        {visibleRoutes.map((route) => {
          const routeIndex = state.routes.findIndex((r) => r.key === route.key);
          const isFocused = state.index === routeIndex;
          const isSos = route.name === "consults";
          const isMessages = route.name === "messages";
          const config = TAB_CONFIG[route.name];

          const onPress = () => {
            if (!isFocused) {
              router.navigate(config.href as never);
            }
          };

          const iconColor = isFocused
            ? isSos
              ? COLORS.textLight
              : COLORS.darkBg
            : isSos
              ? "#FF8A80"
              : "#CFC7D8";

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={config.label}
              onPress={onPress}
              activeOpacity={0.85}
              style={[
                styles.tabItem,
                isFocused &&
                  (isSos ? styles.tabItemSosActive : styles.tabItemActive),
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={isFocused ? config.activeIcon : config.inactiveIcon}
                  size={20}
                  color={iconColor}
                />
                {isMessages && unreadTotal > 0 ? (
                  <View
                    style={[styles.badge, isFocused && styles.badgeOnActive]}
                  >
                    <Text style={styles.badgeText}>
                      {unreadTotal > 99 ? "99+" : unreadTotal}
                    </Text>
                  </View>
                ) : null}
              </View>
              {isFocused && (
                <Text
                  numberOfLines={1}
                  style={[styles.tabLabel, isSos && styles.tabLabelLight]}
                >
                  {config.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
