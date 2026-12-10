import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { mechanicApi } from "../../api/mechanic";
import {
  AppSidebarDrawer,
  DrawerNavGroup,
} from "../../components/AppSidebarDrawer";
import { WorkspaceSwitcherCard } from "../../components/WorkspaceSwitcherCard";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/mechanicProfile.styles";
import type { UpdateMechanicShopPayload } from "../../types/mechanic";

const formatPeso = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === "") return "Not set";
  const num = Number(value);
  if (!Number.isFinite(num)) return "Not set";
  return `₱${num.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export default function MechanicProfileScreen() {
  const queryClient = useQueryClient();
  const { user, mechanicProfile, logout, refreshMe } = useAuth();
  const [sidebarVisible, setSidebarVisible] = useState(false);

  // Edit modal state
  const [editVisible, setEditVisible] = useState(false);
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [bio, setBio] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [yearsExperience, setYearsExperience] = useState("");
  const [diagnosticFee, setDiagnosticFee] = useState("");
  const [serviceStartsAt, setServiceStartsAt] = useState("");
  const [offersVulcanizing, setOffersVulcanizing] = useState(false);
  const [offersMobileRescue, setOffersMobileRescue] = useState(true);
  const [is247, setIs247] = useState(false);
  const [offersTowing, setOffersTowing] = useState(false);

  const {
    data: profile,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ["mechanic-profile"],
    queryFn: mechanicApi.getMyProfile,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      mechanicId,
      payload,
    }: {
      mechanicId: number;
      payload: UpdateMechanicShopPayload;
    }) => mechanicApi.updateShopProfile(mechanicId, payload),
    onSuccess: async () => {
      setEditVisible(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mechanic-profile"] }),
        queryClient.invalidateQueries({ queryKey: ["mechanic-dashboard"] }),
        refreshMe(),
      ]);
      Alert.alert(
        "Shop Updated",
        "Your mechanic profile changes are now live.",
      );
    },
    onError: (error: any) => {
      const apiErrors = error?.response?.data?.errors;
      const firstValidationMsg = apiErrors
        ? Object.values(apiErrors).flat()[0]
        : null;
      const msg =
        (typeof firstValidationMsg === "string" && firstValidationMsg) ||
        error?.response?.data?.message ||
        "Could not save your shop changes right now.";
      Alert.alert("Update Failed", msg);
    },
  });

  const drawerGroups: DrawerNavGroup[] = [
    {
      title: "MECHANIC WORKSPACE",
      items: [
        {
          label: "Command Dashboard",
          icon: "speedometer-outline",
          route: "/(mechanic)",
        },
        {
          label: "Incoming & Active Jobs",
          icon: "construct-outline",
          route: "/(mechanic)/jobs",
        },
        {
          label: "Service Wallet",
          icon: "wallet-outline",
          route: "/(mechanic)/wallet",
        },
      ],
    },
    {
      title: "YOUR ACCOUNT",
      items: [
        {
          label: "Mechanic Profile",
          icon: "person-outline",
          route: "/(mechanic)/profile",
        },
      ],
    },
  ];

  const openEditModal = () => {
    const p = profile as any;
    setShopName(p?.shop_name ?? mechanicProfile?.shop_name ?? "");
    setAddress(p?.address ?? "");
    setSpecialization(p?.specialization ?? "");
    setBio(p?.bio ?? "");
    setContactNumber(p?.contact_number ?? "");
    setEmergencyContact(p?.emergency_contact ?? "");
    setYearsExperience(
      p?.years_experience !== null && p?.years_experience !== undefined
        ? String(p.years_experience)
        : "",
    );
    setDiagnosticFee(
      p?.diagnostic_fee_base !== null && p?.diagnostic_fee_base !== undefined
        ? String(p.diagnostic_fee_base)
        : "",
    );
    setServiceStartsAt(
      p?.service_fee_starts_at !== null &&
        p?.service_fee_starts_at !== undefined
        ? String(p.service_fee_starts_at)
        : "",
    );
    setOffersVulcanizing(Boolean(p?.offers_vulcanizing));
    setOffersMobileRescue(
      p?.offers_mobile_rescue === undefined || p?.offers_mobile_rescue === null
        ? true
        : Boolean(p.offers_mobile_rescue),
    );
    setIs247(Boolean(p?.is_24_7));
    setOffersTowing(Boolean(p?.offers_towing));
    setEditVisible(true);
  };

  const handleSaveShop = () => {
    const targetId = profile?.id ?? mechanicProfile?.id;
    if (!targetId) {
      Alert.alert(
        "Profile Unavailable",
        "Please pull to refresh and try again.",
      );
      return;
    }

    if (!shopName.trim()) {
      Alert.alert(
        "Shop Name Required",
        "Please enter your shop or mechanic name.",
      );
      return;
    }

    if (!address.trim()) {
      Alert.alert(
        "Address Required",
        "Please enter your shop address or service area.",
      );
      return;
    }

    const parsedDiag = Number(diagnosticFee);
    if (
      diagnosticFee.trim() !== "" &&
      (!Number.isFinite(parsedDiag) || parsedDiag < 0)
    ) {
      Alert.alert(
        "Invalid Fee",
        "Diagnostic fee must be a valid non-negative number.",
      );
      return;
    }

    const parsedServiceStart =
      serviceStartsAt.trim() === "" ? null : Number(serviceStartsAt);
    if (
      parsedServiceStart !== null &&
      (!Number.isFinite(parsedServiceStart) || parsedServiceStart < 0)
    ) {
      Alert.alert(
        "Invalid Starting Fee",
        "Service starting fee must be a valid non-negative number.",
      );
      return;
    }

    const parsedYears =
      yearsExperience.trim() === ""
        ? undefined
        : Number.parseInt(yearsExperience, 10);
    if (
      parsedYears !== undefined &&
      (!Number.isFinite(parsedYears) || parsedYears < 0 || parsedYears > 60)
    ) {
      Alert.alert(
        "Invalid Experience",
        "Years of experience must be between 0 and 60.",
      );
      return;
    }

    const payload: UpdateMechanicShopPayload = {
      shop_name: shopName.trim(),
      address: address.trim(),
      specialization: specialization.trim() || null,
      bio: bio.trim() || null,
      emergency_contact: emergencyContact.trim() || null,
      offers_vulcanizing: offersVulcanizing,
      offers_mobile_rescue: offersMobileRescue,
      is_24_7: is247,
      offers_towing: offersTowing,
      service_fee_starts_at: parsedServiceStart,
    };

    if (contactNumber.trim()) {
      payload.contact_number = contactNumber.trim();
    }
    if (diagnosticFee.trim() !== "") {
      payload.diagnostic_fee_base = parsedDiag;
    }
    if (parsedYears !== undefined) {
      payload.years_experience = parsedYears;
    }

    updateMutation.mutate({ mechanicId: targetId, payload });
  };

  const handleRefresh = async () => {
    await Promise.all([refetch(), refreshMe()]);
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

  const fullProfile = profile as any;
  const displayShop =
    fullProfile?.shop_name ||
    mechanicProfile?.shop_name ||
    user?.name ||
    "Mechanic";

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            accessibilityLabel="Open navigation menu"
            onPress={() => setSidebarVisible(true)}
            style={styles.menuBtn}
          >
            <Ionicons name="menu-outline" size={27} color={COLORS.textDark} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerEyebrow}>SHOP SETTINGS</Text>
            <Text style={styles.headerTitle}>Mechanic Profile</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editHeaderBtn}
          activeOpacity={0.85}
          onPress={openEditModal}
        >
          <Ionicons name="create-outline" size={14} color={COLORS.primary} />
          <Text style={styles.editHeaderBtnText}>Edit Shop</Text>
        </TouchableOpacity>
      </View>

      <AppSidebarDrawer
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        groups={drawerGroups}
      />

      {isLoading ? (
        <View style={styles.loadingCenter}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void handleRefresh()}
              tintColor={COLORS.accentPurple}
            />
          }
        >
          {/* Verified Shop Hero */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.avatarBox}>
                <Ionicons name="construct" size={28} color={COLORS.primary} />
              </View>
              <View style={styles.heroInfo}>
                <Text style={styles.shopTitle} numberOfLines={2}>
                  {displayShop}
                </Text>
                <Text style={styles.ownerText} numberOfLines={1}>
                  {user?.name} • {user?.email}
                </Text>
                <View style={styles.verifiedPill}>
                  <Ionicons name="shield-checkmark" size={13} color="#52E0A8" />
                  <Text style={styles.verifiedPillText}>Verified Mechanic</Text>
                </View>
              </View>
            </View>

            <View style={styles.heroMetaRow}>
              <View style={[styles.capabilityPill, styles.capabilityPillGold]}>
                <Ionicons
                  name="cash-outline"
                  size={13}
                  color={COLORS.primary}
                />
                <Text
                  style={[
                    styles.capabilityPillText,
                    styles.capabilityPillTextGold,
                  ]}
                >
                  Diag: {formatPeso(fullProfile?.diagnostic_fee_base)}
                </Text>
              </View>

              {fullProfile?.years_experience != null ? (
                <View style={styles.capabilityPill}>
                  <Ionicons
                    name="ribbon-outline"
                    size={13}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.capabilityPillText}>
                    {fullProfile.years_experience} yrs exp
                  </Text>
                </View>
              ) : null}

              {fullProfile?.offers_vulcanizing ? (
                <View style={styles.capabilityPill}>
                  <Ionicons
                    name="disc-outline"
                    size={13}
                    color={COLORS.primary}
                  />
                  <Text style={styles.capabilityPillText}>Vulcanizing</Text>
                </View>
              ) : null}

              <View style={styles.capabilityPill}>
                <Ionicons
                  name={
                    fullProfile?.offers_mobile_rescue === false
                      ? "storefront-outline"
                      : "navigate-outline"
                  }
                  size={13}
                  color={COLORS.textLight}
                />
                <Text style={styles.capabilityPillText}>
                  {fullProfile?.offers_mobile_rescue === false
                    ? "Walk-In Only"
                    : "Mobile Rescue"}
                </Text>
              </View>

              {fullProfile?.is_24_7 ? (
                <View style={styles.capabilityPill}>
                  <Ionicons
                    name="time-outline"
                    size={13}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.capabilityPillText}>24/7 Rescue</Text>
                </View>
              ) : null}

              {fullProfile?.offers_towing ? (
                <View style={styles.capabilityPill}>
                  <Ionicons
                    name="car-outline"
                    size={13}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.capabilityPillText}>Towing Ready</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Shop Details */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>PUBLIC LISTING</Text>
              <Text style={styles.sectionTitle}>Shop Details & Rates</Text>
            </View>
            <TouchableOpacity onPress={openEditModal}>
              <Text style={styles.editLinkText}>Edit details</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <View style={styles.detailIconBox}>
                <Ionicons
                  name="build-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.detailBody}>
                <Text style={styles.detailLabel}>Specialization</Text>
                <Text style={styles.detailValue}>
                  {fullProfile?.specialization || "General Motorcycle Repair"}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIconBox}>
                <Ionicons
                  name="pricetag-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.detailBody}>
                <Text style={styles.detailLabel}>Pricing</Text>
                <Text style={styles.detailValue}>
                  Diagnostic: {formatPeso(fullProfile?.diagnostic_fee_base)} ·
                  Service starts at{" "}
                  {formatPeso(fullProfile?.service_fee_starts_at)}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIconBox}>
                <Ionicons
                  name="location-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.detailBody}>
                <Text style={styles.detailLabel}>
                  Shop Address / Service Area
                </Text>
                <Text style={styles.detailValue}>
                  {fullProfile?.address || "No address listed yet"}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIconBox}>
                <Ionicons
                  name="call-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.detailBody}>
                <Text style={styles.detailLabel}>Contact Numbers</Text>
                <Text style={styles.detailValue}>
                  Primary: {fullProfile?.contact_number || "Not set"}
                  {fullProfile?.emergency_contact
                    ? `\nEmergency: ${fullProfile.emergency_contact}`
                    : ""}
                </Text>
              </View>
            </View>

            <View style={[styles.detailRow, styles.detailRowLast]}>
              <View style={styles.detailIconBox}>
                <Ionicons
                  name="document-text-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.detailBody}>
                <Text style={styles.detailLabel}>Shop Bio</Text>
                <Text style={styles.detailValue}>
                  {fullProfile?.bio ||
                    "Add a short intro so riders know your strengths."}
                </Text>
              </View>
            </View>
          </View>

          {/* Locked KYC Info */}
          <View style={styles.kycNoticeCard}>
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color={COLORS.accentPurple}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.kycNoticeTitle}>KYC Documents Protected</Text>
              <Text style={styles.kycNoticeText}>
                Editing your shop info will not affect your verified status.
                Government IDs stay locked on file for rider safety.
              </Text>
            </View>
          </View>

          {/* 1-Tap Switch Back to Rider Mode */}
          <WorkspaceSwitcherCard />

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            <Text style={styles.logoutBtnText}>SIGN OUT</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            Rider Buddy • Mechanic Workspace
          </Text>
        </ScrollView>
      )}

      {/* Edit Shop Profile Modal */}
      <Modal
        visible={editVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Shop Profile</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Shop Name *</Text>
              <TextInput
                style={styles.input}
                value={shopName}
                onChangeText={setShopName}
                placeholder="e.g., CDO SpeedMoto Rescue"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Specialization</Text>
              <TextInput
                style={styles.input}
                value={specialization}
                onChangeText={setSpecialization}
                placeholder="e.g., CVT, FI Tuning, Electrical, Vulcanizing"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>
                Shop Address / Service Area *
              </Text>
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="e.g., Carmen, Cagayan de Oro City"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.rowTwoCol}>
                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Diagnostic Fee (₱)</Text>
                  <TextInput
                    style={styles.input}
                    value={diagnosticFee}
                    onChangeText={setDiagnosticFee}
                    keyboardType="numeric"
                    placeholder="150"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Service Starts At (₱)</Text>
                  <TextInput
                    style={styles.input}
                    value={serviceStartsAt}
                    onChangeText={setServiceStartsAt}
                    keyboardType="numeric"
                    placeholder="250"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.rowTwoCol}>
                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Contact Number</Text>
                  <TextInput
                    style={styles.input}
                    value={contactNumber}
                    onChangeText={setContactNumber}
                    keyboardType="phone-pad"
                    placeholder="09XXXXXXXXX"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Years Experience</Text>
                  <TextInput
                    style={styles.input}
                    value={yearsExperience}
                    onChangeText={setYearsExperience}
                    keyboardType="numeric"
                    placeholder="5"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>
                Emergency Hotline (Optional)
              </Text>
              <TextInput
                style={styles.input}
                value={emergencyContact}
                onChangeText={setEmergencyContact}
                keyboardType="phone-pad"
                placeholder="Alternate SOS number"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>Shop Bio</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Tell riders about your tools, brands you service, or response time."
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.switchTitle}>
                    Offers Vulcanizing / Tire Repair
                  </Text>
                  <Text style={styles.switchSubtitle}>
                    Shows a Vulcanizing badge, tire map pin, and matches Flat
                    Tire filters
                  </Text>
                </View>
                <Switch
                  value={offersVulcanizing}
                  onValueChange={setOffersVulcanizing}
                  trackColor={{ false: "#D5CEDD", true: COLORS.accentPurple }}
                  thumbColor={offersVulcanizing ? COLORS.primary : "#FFFFFF"}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.switchTitle}>Roadside Mobile Rescue</Text>
                  <Text style={styles.switchSubtitle}>
                    {offersMobileRescue
                      ? "Accepts live in-app SOS dispatch to stranded riders"
                      : "Walk-In Shop Only — still pinned on the map for Directions"}
                  </Text>
                </View>
                <Switch
                  value={offersMobileRescue}
                  onValueChange={setOffersMobileRescue}
                  trackColor={{ false: "#D5CEDD", true: COLORS.accentPurple }}
                  thumbColor={offersMobileRescue ? COLORS.primary : "#FFFFFF"}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.switchTitle}>24/7 Emergency Service</Text>
                  <Text style={styles.switchSubtitle}>
                    Show riders you accept late-night SOS calls
                  </Text>
                </View>
                <Switch
                  value={is247}
                  onValueChange={setIs247}
                  trackColor={{ false: "#D5CEDD", true: COLORS.accentPurple }}
                  thumbColor={is247 ? COLORS.primary : "#FFFFFF"}
                />
              </View>

              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.switchTitle}>
                    Offers Towing / Recovery
                  </Text>
                  <Text style={styles.switchSubtitle}>
                    Display towing badge on your mechanic listing
                  </Text>
                </View>
                <Switch
                  value={offersTowing}
                  onValueChange={setOffersTowing}
                  trackColor={{ false: "#D5CEDD", true: COLORS.accentPurple }}
                  thumbColor={offersTowing ? COLORS.primary : "#FFFFFF"}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  updateMutation.isPending && styles.saveBtnDisabled,
                ]}
                onPress={handleSaveShop}
                disabled={updateMutation.isPending}
                activeOpacity={0.85}
              >
                {updateMutation.isPending ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={COLORS.primary}
                    />
                    <Text style={styles.saveBtnText}>Save Shop Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
