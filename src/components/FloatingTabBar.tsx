import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Keyboard, Platform, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../constants/theme";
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
  garage: {
    label: "Garage",
    href: "/(tabs)/garage",
    activeIcon: "bicycle",
    inactiveIcon: "bicycle-outline",
  },
  consults: {
    label: "SOS",
    href: "/(tabs)/consults",
    activeIcon: "flash",
    inactiveIcon: "flash-outline",
  },
  requests: {
    label: "Requests",
    href: "/(tabs)/requests",
    activeIcon: "receipt",
    inactiveIcon: "receipt-outline",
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
          const config = TAB_CONFIG[route.name];

          const onPress = () => {
            if (!isFocused) {
              router.navigate(config.href as any);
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
              <Ionicons
                name={isFocused ? config.activeIcon : config.inactiveIcon}
                size={20}
                color={iconColor}
              />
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
