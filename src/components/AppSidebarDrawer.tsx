import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { resolveMediaUrl } from "../api/profile";
import { COLORS } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../context/ChatContext";
import { styles } from "../styles/sideBarDrawer.styles";

export interface DrawerNavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  badgeKey?: "chat";
}

export interface DrawerNavGroup {
  title: string;
  items: DrawerNavItem[];
}

interface AppSidebarDrawerProps {
  visible: boolean;
  onClose: () => void;
  groups: DrawerNavGroup[];
}

export const AppSidebarDrawer: React.FC<AppSidebarDrawerProps> = ({
  visible,
  onClose,
  groups,
}) => {
  const router = useRouter();
  const {
    user,
    capabilities,
    mechanicProfile,
    activeMode,
    switchMode,
    refreshMe,
  } = useAuth();
  const { unreadTotal } = useChat();
  const [switching, setSwitching] = useState(false);

  const status = capabilities.mechanic_verification_status;
  const isMechanicMode = activeMode === "mechanic";
  const avatarUri = resolveMediaUrl(user?.avatar_url);

  const navigateAndClose = (route: string) => {
    onClose();
    router.push(route as any);
  };

  const handleWorkspaceAction = async () => {
    if (status === "approved") {
      setSwitching(true);
      try {
        const targetMode = isMechanicMode ? "rider" : "mechanic";
        onClose();
        await switchMode(targetMode);
      } finally {
        setSwitching(false);
      }
      return;
    }

    if (status === "pending") {
      setSwitching(true);
      try {
        await refreshMe();
        navigateAndClose("/(tabs)/profile");
      } finally {
        setSwitching(false);
      }
      return;
    }

    // "none" or "rejected" -> open mechanic application / resubmission screen
    navigateAndClose("/mechanic-apply");
  };

  const getButtonLabel = () => {
    if (status === "approved") {
      return isMechanicMode
        ? "Switch to Rider Mode"
        : "Switch to Mechanic Mode";
    }
    if (status === "pending") {
      return "Application Under Review";
    }
    if (status === "rejected") {
      return "Fix & Resubmit Application";
    }
    return "Become a Mechanic";
  };

  const getCaption = () => {
    if (status === "approved") {
      return isMechanicMode
        ? "Currently managing roadside jobs & shop availability."
        : `Verified: ${mechanicProfile?.shop_name || "Mechanic Workspace"}`;
    }
    if (status === "pending") {
      return "Your mechanic credentials are being verified by admin.";
    }
    if (status === "rejected") {
      return "Your mechanic application needs updates before approval.";
    }
    return "Offer roadside repairs and earn on your own schedule.";
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.drawer}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Profile summary */}
            <TouchableOpacity
              onPress={() =>
                navigateAndClose(
                  isMechanicMode ? "/(mechanic)/profile" : "/(tabs)/profile",
                )
              }
              style={styles.profileRow}
            >
              <View style={styles.avatarCircle}>
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons
                    name={
                      isMechanicMode ? "construct-outline" : "person-outline"
                    }
                    size={24}
                    color={COLORS.accentPurple}
                  />
                )}
              </View>

              <View style={styles.profileTextGroup}>
                <Text numberOfLines={1} style={styles.userName}>
                  {user?.name || "Rider"}
                </Text>
                <Text style={styles.userSubtitle}>
                  View and manage your profile
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>

            {/* Navigation groups */}
            {groups.map((group) => (
              <View key={group.title} style={styles.navGroup}>
                <Text style={styles.groupTitle}>{group.title}</Text>

                {group.items.map((item) => {
                  const badgeCount = item.badgeKey === "chat" ? unreadTotal : 0;

                  return (
                    <TouchableOpacity
                      key={item.label}
                      onPress={() => navigateAndClose(item.route)}
                      style={styles.navItem}
                    >
                      <Ionicons
                        name={item.icon}
                        size={21}
                        color={COLORS.accentPurple}
                      />
                      <Text style={styles.navItemLabel}>{item.label}</Text>
                      {badgeCount > 0 ? (
                        <View style={styles.navBadge}>
                          <Text style={styles.navBadgeText}>
                            {badgeCount > 99 ? "99+" : badgeCount}
                          </Text>
                        </View>
                      ) : null}
                      <Ionicons
                        name="chevron-forward"
                        size={15}
                        color={COLORS.textMuted}
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            {/* Bottom inDrive-style Workspace Switcher */}
            <View style={styles.bottomSection}>
              <View style={styles.modeCard}>
                <View style={styles.modeHeader}>
                  <View style={styles.modeBadge}>
                    <View
                      style={[
                        styles.modeBadgeDot,
                        isMechanicMode && styles.modeBadgeDotOnline,
                      ]}
                    />
                    <Text style={styles.modeBadgeText}>
                      {isMechanicMode ? "Mechanic Mode" : "Rider Mode"}
                    </Text>
                  </View>

                  <Ionicons
                    name={isMechanicMode ? "construct" : "bicycle"}
                    size={18}
                    color={COLORS.primary}
                  />
                </View>

                <Text style={styles.modeCaption}>{getCaption()}</Text>

                <TouchableOpacity
                  style={[
                    styles.switchPillBtn,
                    status === "pending" && styles.switchPillBtnSecondary,
                    switching && styles.switchPillBtnDisabled,
                  ]}
                  onPress={handleWorkspaceAction}
                  disabled={switching}
                  activeOpacity={0.85}
                >
                  {switching ? (
                    <ActivityIndicator
                      size="small"
                      color={
                        status === "pending" ? COLORS.textLight : COLORS.darkBg
                      }
                    />
                  ) : (
                    <>
                      <Ionicons
                        name={
                          status === "approved"
                            ? "swap-horizontal"
                            : status === "pending"
                              ? "time-outline"
                              : "construct-outline"
                        }
                        size={18}
                        color={
                          status === "pending"
                            ? COLORS.textLight
                            : COLORS.darkBg
                        }
                      />
                      <Text
                        style={[
                          styles.switchPillText,
                          status === "pending" && styles.switchPillTextLight,
                        ]}
                      >
                        {getButtonLabel()}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons
                name="close-outline"
                size={20}
                color={COLORS.textMuted}
              />
              <Text style={styles.closeBtnText}>Close menu</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Pressable
          style={styles.dismissArea}
          accessibilityLabel="Close navigation menu"
          onPress={onClose}
        />
      </View>
    </Modal>
  );
};
