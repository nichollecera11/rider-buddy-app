import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { resolveMediaUrl } from "../../api/profile";
import { AppSidebarDrawer } from "../../components/AppSidebarDrawer";
import { WorkspaceSwitcherCard } from "../../components/WorkspaceSwitcherCard";
import { RIDER_DRAWER_GROUPS } from "../../constants/navigation";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/profile.styles";

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "RB";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, capabilities, logout, refreshMe } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const verificationStatus = capabilities.rider_verification_status;
  const avatarUri = resolveMediaUrl(user?.avatar_url);

  const badgeMeta = (() => {
    switch (verificationStatus) {
      case "approved":
        return {
          label: "VERIFIED RIDER",
          icon: "shield-checkmark" as const,
          color: COLORS.success,
          containerStyle: styles.badge,
          textStyle: styles.badgeText,
        };
      case "pending":
        return {
          label: "ID UNDER REVIEW",
          icon: "time" as const,
          color: COLORS.warning,
          containerStyle: [styles.badge, styles.badgePending],
          textStyle: [styles.badgeText, styles.badgeTextPending],
        };
      case "rejected":
        return {
          label: "VERIFICATION REJECTED",
          icon: "alert-circle" as const,
          color: COLORS.danger,
          containerStyle: [styles.badge, styles.badgeRejected],
          textStyle: [styles.badgeText, styles.badgeTextRejected],
        };
      default:
        return {
          label: "UNVERIFIED RIDER",
          icon: "shield-outline" as const,
          color: COLORS.accentPurple,
          containerStyle: [styles.badge, styles.badgeUnverified],
          textStyle: [styles.badgeText, styles.badgeTextUnverified],
        };
    }
  })();

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshMe();
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out of Rider Buddy?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await logout();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            onPress={() => setSidebarVisible(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu-outline" size={26} color={COLORS.textDark} />
          </TouchableOpacity>

          <View>
            <Text style={styles.headerEyebrow}>RIDER ACCOUNT</Text>
            <Text style={styles.headerTitle}>Profile & Settings</Text>
          </View>
        </View>

        <View style={styles.modePill}>
          <View style={styles.modePillDot} />
          <Text style={styles.modePillText}>Rider</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.accentPurple}
          />
        }
      >
        {/* User Identity Card */}
        <TouchableOpacity
          style={styles.profileCard}
          activeOpacity={0.85}
          onPress={() => router.push("/profile/edit" as any)}
        >
          <View style={styles.avatarBox}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitials}>
                {getInitials(user?.name)}
              </Text>
            )}
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.name || "Rider"}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {user?.email || "rider@example.com"}
            </Text>
            {user?.phone ? (
              <Text style={styles.userMetaLine} numberOfLines={1}>
                {user.phone}
                {user?.address ? ` • ${user.address}` : ""}
              </Text>
            ) : null}
            <View style={styles.badgeRow}>
              <View style={badgeMeta.containerStyle}>
                <Ionicons
                  name={badgeMeta.icon}
                  size={12}
                  color={badgeMeta.color}
                />
                <Text style={badgeMeta.textStyle}>{badgeMeta.label}</Text>
              </View>
            </View>
          </View>

          <View style={styles.editProfileBtn}>
            <Ionicons
              name="create-outline"
              size={18}
              color={COLORS.accentPurple}
            />
          </View>
        </TouchableOpacity>

        {/* Conditional Verify Rider ID Prompt */}
        {verificationStatus !== "approved" && (
          <TouchableOpacity
            style={styles.verifyPromptBanner}
            activeOpacity={0.85}
            onPress={() => router.push("/profile/edit?tab=verify" as any)}
          >
            <View style={styles.verifyPromptLeft}>
              <Ionicons
                name={
                  verificationStatus === "pending"
                    ? "time-outline"
                    : "id-card-outline"
                }
                size={22}
                color={COLORS.primary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.verifyPromptTitle}>
                  {verificationStatus === "pending"
                    ? "Rider ID Under Review"
                    : verificationStatus === "rejected"
                      ? "Resubmit Rider ID Verification"
                      : "Verify Your Rider Profile"}
                </Text>
                <Text style={styles.verifyPromptSubtitle}>
                  {verificationStatus === "pending"
                    ? "We're checking your ID so you can post in Rider Buy & Sell."
                    : "Required before posting parts in Rider Buy & Sell."}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
          </TouchableOpacity>
        )}

        {/* Dual-Mode Workspace Switcher */}
        <WorkspaceSwitcherCard />

        {/* Quick Access */}
        <Text style={styles.sectionEyebrow}>GARAGE & MARKETPLACE</Text>
        <Text style={styles.sectionTitle}>Quick Access</Text>

        <View style={styles.menuGroup}>
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.75}
            onPress={() => router.push("/garage")}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxPurple]}>
                <Ionicons
                  name="bicycle-outline"
                  size={20}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>Registered Motorcycles</Text>
                <Text style={styles.menuSubtext}>
                  Manage bikes, plate numbers & logs
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.75}
            onPress={() => router.push("/(tabs)/requests")}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxGreen]}>
                <Ionicons
                  name="receipt-outline"
                  size={20}
                  color={COLORS.success}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>Service History</Text>
                <Text style={styles.menuSubtext}>
                  Active & completed consultations
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemLast]}
            activeOpacity={0.75}
            onPress={() => router.push("/(tabs)/shop")}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxGold]}>
                <Ionicons
                  name="storefront-outline"
                  size={20}
                  color={COLORS.darkBg}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>Parts & Gear Shop</Text>
                <Text style={styles.menuSubtext}>
                  Official shops & Rider Buy & Sell
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Account Settings */}
        <Text style={styles.sectionEyebrow}>PREFERENCES</Text>
        <Text style={styles.sectionTitle}>Account Settings</Text>

        <View style={styles.menuGroup}>
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.75}
            onPress={() => router.push("/profile/edit" as any)}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxPurple]}>
                <Ionicons
                  name="person-circle-outline"
                  size={20}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>Edit Profile & Rider ID</Text>
                <Text style={styles.menuSubtext}>
                  Photo, mobile number, address & KYC ID
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.75}
            onPress={() => router.push("/lto-documents" as any)}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxGreen]}>
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color={COLORS.success}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>LTO Documents & OR/CR</Text>
                <Text style={styles.menuSubtext}>
                  Store digital copies of bike papers
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemLast]}
            activeOpacity={0.75}
            onPress={() => router.push("/security" as any)}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIconBox, styles.iconBoxAmber]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color={COLORS.warning}
                />
              </View>
              <View style={styles.menuTextGroup}>
                <Text style={styles.menuText}>Security & Password</Text>
                <Text style={styles.menuSubtext}>
                  Update password & login protection
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Rider Buddy v1.0.0</Text>
      </ScrollView>

      {/* Shared Sidebar Drawer */}
      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={RIDER_DRAWER_GROUPS}
      />
    </SafeAreaView>
  );
}
