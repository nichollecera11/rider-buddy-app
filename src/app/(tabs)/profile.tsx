import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
  const { user, logout, refreshMe } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshMe();
    } finally {
      setRefreshing(false);
    }
  };

  const handleComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      `${feature} is currently in development and will be available in an upcoming update.`,
    );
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
        <View style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.name || "Rider"}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {user?.email || "rider@example.com"}
            </Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Ionicons
                  name="shield-checkmark"
                  size={12}
                  color={COLORS.success}
                />
                <Text style={styles.badgeText}>VERIFIED RIDER</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Dual-Mode Workspace Switcher */}
        <WorkspaceSwitcherCard />

        {/* Quick Access */}
        <Text style={styles.sectionEyebrow}>GARAGE & MARKETPLACE</Text>
        <Text style={styles.sectionTitle}>Quick Access</Text>

        <View style={styles.menuGroup}>
          <TouchableOpacity
            style={styles.menuItem}
            activeOpacity={0.75}
            onPress={() => router.push("/(tabs)/garage")}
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
                  Browse upcoming partner marketplace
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
            onPress={() => router.push("/lto-documents")}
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
            <View style={styles.menuRight}>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={COLORS.textMuted}
              />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, styles.menuItemLast]}
            activeOpacity={0.75}
            onPress={() => handleComingSoon("Security & Password")}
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
            <View style={styles.menuRight}>
              <View style={styles.soonPill}>
                <Text style={styles.soonPillText}>SOON</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={COLORS.textMuted}
              />
            </View>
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
