import { Ionicons } from "@expo/vector-icons";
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
import { WorkspaceSwitcherCard } from "../../components/WorkspaceSwitcherCard";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/profile.styles";

export default function MechanicProfileScreen() {
  const { user, mechanicProfile, logout, refreshMe } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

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
    <SafeAreaView style={styles.container}>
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
        <Text style={styles.headerTitle}>Mechanic Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <Ionicons name="construct" size={32} color={COLORS.primary} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {mechanicProfile?.shop_name || user?.name || "Mechanic"}
            </Text>
            <Text style={styles.userEmail}>
              {user?.name} • {user?.email}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>VERIFIED MECHANIC</Text>
            </View>
          </View>
        </View>

        {/* 1-Tap Switch Back to Rider Mode */}
        <WorkspaceSwitcherCard />

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons
            name="log-out-outline"
            size={22}
            color={COLORS.danger}
            style={{ marginRight: 8 }}
          />
          <Text style={styles.logoutBtnText}>SIGN OUT</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Rider Buddy • Mechanic Workspace</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
