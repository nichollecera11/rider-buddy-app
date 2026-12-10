import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { mechanicApi } from "../../api/mechanic";
import { COLORS } from "../../constants/theme";
import { styles } from "../../styles/mechanicJobs.styles";
import { ConsultationStatus, MechanicConsultation } from "../../types/mechanic";

type StatusFilter = "all" | ConsultationStatus;

const FILTER_OPTIONS: Array<{ key: StatusFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
];

export default function MechanicJobsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [acceptingId, setAcceptingId] = useState<number | null>(null);

  const {
    data: jobs = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ["mechanic-consultations", statusFilter],
    queryFn: () =>
      mechanicApi.getConsultations(
        statusFilter === "all" ? undefined : { status: statusFilter },
      ),
  });

  const acceptMutation = useMutation({
    mutationFn: (consultationId: number) =>
      mechanicApi.acceptConsultation(consultationId),
    onMutate: (consultationId) => {
      setAcceptingId(consultationId);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["mechanic-consultations"] }),
        queryClient.invalidateQueries({ queryKey: ["mechanic-dashboard"] }),
      ]);
      Alert.alert(
        "Job Accepted",
        "You have accepted this consultation. Head to the rider and scan their QR code upon arrival.",
      );
    },
    onError: (error: any) => {
      const msg =
        error?.response?.data?.message || "Unable to accept this consultation.";
      Alert.alert("Action Failed", msg);
    },
    onSettled: () => {
      setAcceptingId(null);
    },
  });

  const formatPeso = (value: string | number | null | undefined) => {
    const num = Number(value);
    if (!Number.isFinite(num) || value === null || value === "") {
      return "Fee TBD";
    }
    return `₱${num.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const renderJobCard = ({ item }: { item: MechanicConsultation }) => {
    const isSos = item.consultation_type === "sos";
    const isPending = item.status === "pending";
    const isAcceptingThis = acceptingId === item.id;

    return (
      <View style={[styles.jobCard, isSos && styles.jobCardSos]}>
        <View style={styles.cardTopRow}>
          <View style={styles.pillRow}>
            <View style={isSos ? styles.typePillSos : styles.typePillStandard}>
              <Text
                style={isSos ? styles.typeTextSos : styles.typeTextStandard}
              >
                {isSos ? "SOS RESCUE" : "STANDARD"}
              </Text>
            </View>

            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            {item.payment_method ? (
              <View style={styles.paymentPill}>
                <Text style={styles.paymentPillText}>
                  {item.payment_method === "gcash"
                    ? "GCash"
                    : item.payment_method === "maya"
                      ? "Maya"
                      : "Cash"}
                </Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.feeText}>
            {formatPeso(item.agreed_diagnostic_fee)}
          </Text>
        </View>

        <Text style={styles.riderName}>{item.user?.name || "Rider"}</Text>
        <Text style={styles.bikeLine}>
          {[
            item.motorcycle?.brand?.name,
            item.motorcycle?.model,
            item.motorcycle?.plate_number,
          ]
            .filter(Boolean)
            .join(" · ") || "Registered Motorcycle"}
        </Text>

        <Text style={styles.issueText} numberOfLines={3}>
          {item.issue_description}
        </Text>

        {item.location_name ? (
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={15}
              color={COLORS.accentPurple}
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.location_name}
            </Text>
          </View>
        ) : null}

        <View style={styles.cardActions}>
          {isPending && (
            <TouchableOpacity
              style={[styles.acceptBtn, isAcceptingThis && styles.btnDisabled]}
              onPress={() => acceptMutation.mutate(item.id)}
              disabled={isAcceptingThis}
              activeOpacity={0.85}
            >
              {isAcceptingThis ? (
                <ActivityIndicator size="small" color={COLORS.darkBg} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={17}
                    color={COLORS.darkBg}
                  />
                  <Text style={styles.acceptBtnText}>Accept Job</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.detailsBtn}
            onPress={() => router.push(`/consultation/${item.id}` as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.detailsBtnText}>View Details</Text>
            <Ionicons
              name="chevron-forward"
              size={15}
              color={COLORS.textLight}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>MECHANIC DISPATCH</Text>
        <Text style={styles.title}>Job Board</Text>
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
        >
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setStatusFilter(option.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.emptyBox}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderJobCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={COLORS.accentPurple}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons
                name="construct-outline"
                size={40}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyTitle}>No jobs found</Text>
              <Text style={styles.emptySubtitle}>
                {statusFilter === "all"
                  ? "Incoming consultations assigned to your shop will appear here."
                  : `You have no ${statusFilter} consultations right now.`}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
