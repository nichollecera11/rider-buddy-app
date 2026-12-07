import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS } from "../../constants/theme";
import { shopStyles as styles } from "../../styles/shop.styles";

type CategoryPreview = {
  id: string;
  title: string;
  note: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const CATEGORIES: CategoryPreview[] = [
  {
    id: "oils",
    title: "Oils & Fluids",
    note: "Engine oil, gear oil, coolant",
    icon: "water-outline",
  },
  {
    id: "cvt",
    title: "CVT & Drive",
    note: "Belts, rollers, chains, sprockets",
    icon: "cog-outline",
  },
  {
    id: "tires",
    title: "Tires & Tubes",
    note: "Tubeless tires, sealants, valves",
    icon: "disc-outline",
  },
  {
    id: "brakes",
    title: "Brakes",
    note: "Brake pads, shoes, rotors",
    icon: "stop-circle-outline",
  },
  {
    id: "electrical",
    title: "Battery & Spark",
    note: "Batteries, spark plugs, relays",
    icon: "battery-charging-outline",
  },
  {
    id: "gear",
    title: "Rider Gear",
    note: "Helmets, gloves, rain gear",
    icon: "shield-outline",
  },
];

export default function ShopScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTextGroup}>
            <Text style={styles.headerEyebrow}>RIDER MARKETPLACE</Text>
            <Text style={styles.headerTitle}>Parts & Gear</Text>
            <Text style={styles.headerSubtitle}>
              Verified motorcycle parts from local partner shops
            </Text>
          </View>

          <View style={styles.comingSoonPill}>
            <Text style={styles.comingSoonPillText}>COMING SOON</Text>
          </View>
        </View>

        {/* HERO BANNER */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Ionicons
              name="storefront-outline"
              size={13}
              color={COLORS.primary}
            />
            <Text style={styles.heroBadgeText}>PARTNER SHOPS ONBOARDING</Text>
          </View>

          <Text style={styles.heroTitle}>
            Genuine Parts Matched to Your Garage
          </Text>
          <Text style={styles.heroSubtitle}>
            Soon you will be able to browse bike-compatible parts, compare local
            shop stock, and order replacements directly for mechanic
            installation.
          </Text>

          <View style={styles.heroPerksRow}>
            <View style={styles.heroPerkChip}>
              <Ionicons
                name="checkmark-circle-outline"
                size={13}
                color={COLORS.primary}
              />
              <Text style={styles.heroPerkText}>Bike-Fit Matching</Text>
            </View>
            <View style={styles.heroPerkChip}>
              <Ionicons
                name="shield-checkmark-outline"
                size={13}
                color={COLORS.primary}
              />
              <Text style={styles.heroPerkText}>Verified Local Shops</Text>
            </View>
          </View>
        </View>

        {/* CATEGORY PREVIEW */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Categories</Text>
          <Text style={styles.sectionHint}>6 CATEGORIES</Text>
        </View>

        <View style={styles.categoryGrid}>
          {CATEGORIES.map((item) => (
            <View key={item.id} style={styles.categoryCard}>
              <View style={styles.categoryIconBox}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={COLORS.accentPurple}
                />
              </View>
              <Text style={styles.categoryTitle}>{item.title}</Text>
              <Text style={styles.categoryNote}>{item.note}</Text>
            </View>
          ))}
        </View>

        {/* NEED HELP NOW CTA */}
        <View style={styles.ctaCard}>
          <Text style={styles.ctaTitle}>
            Need a replacement part right now?
          </Text>
          <Text style={styles.ctaSubtitle}>
            Request a nearby mechanic through SOS or Diagnostics—many partner
            mechanics bring common consumables like spark plugs, batteries, and
            tire plugs on site.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.ctaButton}
            onPress={() => router.push("/(tabs)/consults")}
          >
            <Ionicons name="flash" size={17} color={COLORS.darkBg} />
            <Text style={styles.ctaButtonText}>Request Roadside Mechanic</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
