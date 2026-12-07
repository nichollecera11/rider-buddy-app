import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { walletApi } from "../../api/wallet";
import {
    AppSidebarDrawer,
    DrawerNavGroup,
} from "../../components/AppSidebarDrawer";
import { COLORS } from "../../constants/theme";
import { styles } from "../../styles/mechanicWallet.styles";
import type {
    SubmitTopupPayload,
    WalletTransaction,
    WalletTransactionType,
} from "../../types/wallet";

const QUICK_AMOUNTS = [100, 200, 300, 500, 1000];
const GCASH_RECEIVER_NUMBER = "09068461463";
const GCASH_ACCOUNT_NAME = "NICHOL LECERA";

const formatPeso = (value: string | number | undefined) => {
  const num = Number(value ?? 0);
  return `₱${num.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const transactionLabel = (type: WalletTransactionType) => {
  switch (type) {
    case "bonus":
      return "Launch Starter Bonus";
    case "topup":
      return "GCash Credit Top-Up";
    case "commission_deduction":
      return "Job Platform Fee";
    case "refund":
      return "Fee Refund";
    case "admin_adjustment":
      return "Admin Adjustment";
    default:
      return "Wallet Activity";
  }
};

export default function MechanicWalletScreen() {
  const queryClient = useQueryClient();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"ledger" | "topups">("ledger");

  // Top-up modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [amountInput, setAmountInput] = useState("200");
  const [gcashRef, setGcashRef] = useState("");
  const [receipt, setReceipt] = useState<
    SubmitTopupPayload["receipt_image"] | null
  >(null);

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ["mechanic-wallet"],
    queryFn: walletApi.getWallet,
  });

  const topupMutation = useMutation({
    mutationFn: (payload: SubmitTopupPayload) => walletApi.submitTopup(payload),
    onSuccess: async () => {
      setModalVisible(false);
      setAmountInput("200");
      setGcashRef("");
      setReceipt(null);
      setActiveTab("topups");

      await queryClient.invalidateQueries({ queryKey: ["mechanic-wallet"] });
      Alert.alert(
        "Top-Up Submitted",
        "Your GCash receipt has been sent for verification. Credits will reflect right after admin approval.",
      );
    },
    onError: (error: any) => {
      const apiErrors = error?.response?.data?.errors;
      const firstValidationMsg = apiErrors
        ? Object.values(apiErrors).flat()[0]
        : null;
      const message =
        (typeof firstValidationMsg === "string" && firstValidationMsg) ||
        error?.response?.data?.message ||
        "Could not submit your GCash top-up right now.";
      Alert.alert("Submission Failed", message);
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

  const pickReceiptImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo Library Permission Needed",
        "Please allow gallery access to upload your GCash receipt screenshot.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      const extMatch = asset.uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
      const rawExt = (extMatch?.[1] || "jpg").toLowerCase();
      const ext = ["jpg", "jpeg", "png", "webp"].includes(rawExt)
        ? rawExt
        : "jpg";
      const mime =
        asset.mimeType ||
        (ext === "png"
          ? "image/png"
          : ext === "webp"
            ? "image/webp"
            : "image/jpeg");

      setReceipt({
        uri: asset.uri,
        name: `gcash_receipt_${Date.now()}.${ext}`,
        type: mime,
      });
    }
  };

  const handleSubmitTopup = () => {
    const parsedAmount = Number(amountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 50) {
      Alert.alert("Invalid Amount", "Minimum GCash top-up amount is ₱50.");
      return;
    }
    if (gcashRef.trim().length < 6) {
      Alert.alert(
        "Reference Number Required",
        "Enter the full GCash reference number (at least 6 characters).",
      );
      return;
    }
    if (!receipt) {
      Alert.alert(
        "Receipt Screenshot Needed",
        "Please upload your GCash confirmation screenshot.",
      );
      return;
    }

    topupMutation.mutate({
      amount: parsedAmount,
      gcash_reference_no: gcashRef.trim(),
      receipt_image: receipt,
    });
  };

  const wallet = data?.wallet;
  const transactions = data?.transactions ?? [];
  const topupRequests = data?.topup_requests ?? [];
  const ratePercent = wallet
    ? wallet.commission_rate <= 1
      ? Math.round(wallet.commission_rate * 100)
      : Math.round(wallet.commission_rate)
    : 10;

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
            <Text style={styles.headerEyebrow}>PAY-PER-JOB CREDITS</Text>
            <Text style={styles.headerTitle}>Service Wallet</Text>
          </View>
        </View>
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
              onRefresh={() => {
                refetch();
              }}
              tintColor={COLORS.accentPurple}
            />
          }
        >
          {/* Balance Hero Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <Text style={styles.heroEyebrow}>AVAILABLE CREDITS</Text>
              <View
                style={[
                  styles.statusBadge,
                  wallet?.can_go_online
                    ? styles.statusBadgeOk
                    : styles.statusBadgeLow,
                ]}
              >
                <Ionicons
                  name={
                    wallet?.can_go_online ? "checkmark-circle" : "alert-circle"
                  }
                  size={13}
                  color={wallet?.can_go_online ? "#52E0A8" : "#FF8A80"}
                />
                <Text
                  style={[
                    styles.statusBadgeText,
                    wallet?.can_go_online
                      ? styles.statusBadgeTextOk
                      : styles.statusBadgeTextLow,
                  ]}
                >
                  {wallet?.is_frozen
                    ? "Wallet Frozen"
                    : wallet?.can_go_online
                      ? "Ready to Go Online"
                      : "Low Balance"}
                </Text>
              </View>
            </View>

            <Text style={styles.balanceValue}>
              {formatPeso(wallet?.balance)}
            </Text>
            <Text style={styles.heroSubtext}>
              Zero monthly subscription. {ratePercent}% fee applies only when a
              job completes (min {formatPeso(wallet?.min_online_balance ?? 50)}{" "}
              to go online).
            </Text>

            <View style={styles.heroStatsRow}>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatLabel}>Total Top-Ups</Text>
                <Text style={styles.heroStatValue}>
                  {formatPeso(wallet?.total_topups)}
                </Text>
              </View>
              <View style={styles.heroStatItem}>
                <Text style={styles.heroStatLabel}>Fees Deducted</Text>
                <Text style={styles.heroStatValue}>
                  {formatPeso(wallet?.total_fees_deducted)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.topupCtaBtn}
              activeOpacity={0.85}
              onPress={() => setModalVisible(true)}
            >
              <Ionicons name="add-circle" size={19} color={COLORS.darkBg} />
              <Text style={styles.topupCtaText}>Top Up via GCash</Text>
            </TouchableOpacity>
          </View>

          {/* Low Balance Warning */}
          {wallet && !wallet.can_go_online ? (
            <View style={styles.warningBanner}>
              <Ionicons
                name="warning-outline"
                size={20}
                color={COLORS.danger}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.warningTitle}>
                  Minimum {formatPeso(wallet.min_online_balance)} required to go
                  online
                </Text>
                <Text style={styles.warningText}>
                  Top up via GCash to unlock your Go Online switch and receive
                  nearby roadside SOS jobs.
                </Text>
              </View>
            </View>
          ) : null}

          {/* Ledger / Top-Up Requests Switcher */}
          <View style={styles.segmentRow}>
            <TouchableOpacity
              style={[
                styles.segmentBtn,
                activeTab === "ledger" && styles.segmentBtnActive,
              ]}
              onPress={() => setActiveTab("ledger")}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === "ledger" && styles.segmentTextActive,
                ]}
              >
                Credit Ledger ({transactions.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentBtn,
                activeTab === "topups" && styles.segmentBtnActive,
              ]}
              onPress={() => setActiveTab("topups")}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === "topups" && styles.segmentTextActive,
                ]}
              >
                GCash Top-Ups ({topupRequests.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          {activeTab === "ledger" ? (
            <View style={styles.listCard}>
              {transactions.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Ionicons
                    name="receipt-outline"
                    size={32}
                    color={COLORS.textMuted}
                  />
                  <Text style={styles.emptyTitle}>No transactions yet</Text>
                  <Text style={styles.emptySubtext}>
                    Starter bonuses, GCash top-ups, and completed job fees will
                    appear here.
                  </Text>
                </View>
              ) : (
                transactions.map((tx: WalletTransaction, idx: number) => {
                  const rawAmount = Number(tx.amount);
                  const isDebit =
                    tx.type === "commission_deduction" || rawAmount < 0;
                  const absAmount = Math.abs(rawAmount);

                  return (
                    <View
                      key={tx.id}
                      style={[
                        styles.rowItem,
                        idx === transactions.length - 1 && styles.rowItemLast,
                      ]}
                    >
                      <View
                        style={[
                          styles.rowIconBox,
                          isDebit ? styles.rowIconDebit : styles.rowIconCredit,
                        ]}
                      >
                        <Ionicons
                          name={
                            isDebit ? "arrow-up-outline" : "arrow-down-outline"
                          }
                          size={18}
                          color={isDebit ? COLORS.danger : COLORS.success}
                        />
                      </View>

                      <View style={styles.rowBody}>
                        <Text style={styles.rowTitle}>
                          {transactionLabel(tx.type)}
                        </Text>
                        <Text style={styles.rowMeta} numberOfLines={2}>
                          {tx.notes || formatDate(tx.created_at)}
                        </Text>
                        {tx.notes ? (
                          <Text style={styles.rowMeta}>
                            {formatDate(tx.created_at)}
                          </Text>
                        ) : null}
                      </View>

                      <View style={styles.rowRight}>
                        <Text
                          style={
                            isDebit ? styles.amountDebit : styles.amountCredit
                          }
                        >
                          {isDebit ? "-" : "+"}
                          {formatPeso(absAmount)}
                        </Text>
                        <Text style={styles.balanceAfterText}>
                          Bal: {formatPeso(tx.balance_after)}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          ) : (
            <View style={styles.listCard}>
              {topupRequests.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Ionicons
                    name="phone-portrait-outline"
                    size={32}
                    color={COLORS.textMuted}
                  />
                  <Text style={styles.emptyTitle}>No top-up requests yet</Text>
                  <Text style={styles.emptySubtext}>
                    Tap "Top Up via GCash" above whenever you need more service
                    credits.
                  </Text>
                </View>
              ) : (
                topupRequests.map((req, idx) => (
                  <View
                    key={req.id}
                    style={[
                      styles.rowItem,
                      idx === topupRequests.length - 1 && styles.rowItemLast,
                    ]}
                  >
                    <View style={[styles.rowIconBox, styles.rowIconPending]}>
                      <Ionicons
                        name="wallet-outline"
                        size={18}
                        color={COLORS.accentPurple}
                      />
                    </View>

                    <View style={styles.rowBody}>
                      <Text style={styles.rowTitle}>
                        Ref: {req.gcash_reference_no}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {formatDate(req.created_at)}
                      </Text>
                      {req.status === "rejected" && req.rejection_reason ? (
                        <Text style={styles.rowRejection}>
                          Note: {req.rejection_reason}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.rowRight}>
                      <Text style={styles.rowTitle}>
                        {formatPeso(req.amount)}
                      </Text>
                      <View
                        style={
                          req.status === "approved"
                            ? styles.pillApproved
                            : req.status === "rejected"
                              ? styles.pillRejected
                              : styles.pillPending
                        }
                      >
                        <Text
                          style={
                            req.status === "approved"
                              ? styles.pillApprovedText
                              : req.status === "rejected"
                                ? styles.pillRejectedText
                                : styles.pillPendingText
                          }
                        >
                          {req.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </ScrollView>
      )}

      {/* GCash Top-Up Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Top Up via GCash</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.gcashBox}>
                <Text style={styles.gcashLabel}>SEND GCASH PAYMENT TO</Text>
                <Text style={styles.gcashNumber}>{GCASH_RECEIVER_NUMBER}</Text>
                <Text style={styles.gcashHint}>
                  {GCASH_ACCOUNT_NAME} · Take a screenshot of your GCash receipt
                  with the Reference No. clearly visible.
                </Text>
              </View>

              <Text style={styles.fieldLabel}>Amount (₱50 minimum)</Text>
              <View style={styles.quickAmountRow}>
                {QUICK_AMOUNTS.map((amt) => {
                  const selected = Number(amountInput) === amt;
                  return (
                    <TouchableOpacity
                      key={amt}
                      style={[
                        styles.quickChip,
                        selected && styles.quickChipActive,
                      ]}
                      onPress={() => setAmountInput(String(amt))}
                    >
                      <Text
                        style={[
                          styles.quickChipText,
                          selected && styles.quickChipTextActive,
                        ]}
                      >
                        ₱{amt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TextInput
                style={styles.input}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="numeric"
                placeholder="Enter amount (e.g., 200)"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>GCash Reference Number</Text>
              <TextInput
                style={styles.input}
                value={gcashRef}
                onChangeText={setGcashRef}
                autoCapitalize="characters"
                placeholder="e.g., 9012345678901"
                placeholderTextColor={COLORS.textMuted}
              />

              <Text style={styles.fieldLabel}>GCash Receipt Screenshot</Text>
              <TouchableOpacity
                style={styles.receiptPickerBtn}
                onPress={() => void pickReceiptImage()}
                activeOpacity={0.85}
              >
                {receipt ? (
                  <>
                    <Image
                      source={{ uri: receipt.uri }}
                      style={styles.receiptPreview}
                    />
                    <Text style={styles.receiptPickerText}>
                      Tap to change receipt image
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={26}
                      color={COLORS.accentPurple}
                    />
                    <Text style={styles.receiptPickerText}>
                      Select Receipt Screenshot from Gallery
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  topupMutation.isPending && styles.submitBtnDisabled,
                ]}
                onPress={handleSubmitTopup}
                disabled={topupMutation.isPending}
                activeOpacity={0.85}
              >
                {topupMutation.isPending ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={COLORS.primary}
                    />
                    <Text style={styles.submitBtnText}>
                      Submit GCash Top-Up
                    </Text>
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
