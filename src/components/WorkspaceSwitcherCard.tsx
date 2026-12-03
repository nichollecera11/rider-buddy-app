import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { styles } from "../styles/workspaceSwitcher.styles";

export const WorkspaceSwitcherCard: React.FC = () => {
  const router = useRouter();
  const { capabilities, mechanicProfile, activeMode, switchMode, refreshMe } =
    useAuth();
  const [busy, setBusy] = useState(false);

  const status = capabilities.mechanic_verification_status;
  const isMechanicMode = activeMode === "mechanic";

  const handleToggleWorkspace = async () => {
    setBusy(true);
    try {
      const targetMode = isMechanicMode ? "rider" : "mechanic";
      await switchMode(targetMode);
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshStatus = async () => {
    setBusy(true);
    try {
      await refreshMe();
    } finally {
      setBusy(false);
    }
  };

  const handleOpenOnboarding = () => {
    router.push("/mechanic-apply" as any);
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons
              name={isMechanicMode ? "bicycle" : "construct"}
              size={20}
              color={COLORS.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>
              {status === "approved"
                ? isMechanicMode
                  ? "Mechanic Workspace"
                  : "Switch to Mechanic Mode"
                : status === "pending"
                  ? "Mechanic Application"
                  : status === "rejected"
                    ? "Application Needs Fixes"
                    : "Become a Rider Buddy Mechanic"}
            </Text>
            <Text style={styles.subtitle}>
              {status === "approved"
                ? mechanicProfile?.shop_name || "Verified roadside specialist"
                : status === "pending"
                  ? "Our team is reviewing your mechanic credentials."
                  : status === "rejected"
                    ? "Update your shop details to resubmit for review."
                    : "Accept roadside SOS jobs & earn on your own schedule."}
            </Text>
          </View>
        </View>

        {status === "approved" && (
          <View style={[styles.statusPill, styles.statusPillApproved]}>
            <Text style={[styles.statusPillText, styles.statusTextApproved]}>
              Verified
            </Text>
          </View>
        )}

        {status === "pending" && (
          <View style={[styles.statusPill, styles.statusPillPending]}>
            <Text style={[styles.statusPillText, styles.statusTextPending]}>
              Pending
            </Text>
          </View>
        )}

        {status === "rejected" && (
          <View style={[styles.statusPill, styles.statusPillRejected]}>
            <Text style={[styles.statusPillText, styles.statusTextRejected]}>
              Rejected
            </Text>
          </View>
        )}
      </View>

      {status === "rejected" && mechanicProfile?.rejection_reason ? (
        <View style={styles.reasonBox}>
          <Text style={styles.reasonLabel}>Reviewer note</Text>
          <Text style={styles.reasonText}>
            {mechanicProfile.rejection_reason}
          </Text>
        </View>
      ) : null}

      {status === "approved" && (
        <TouchableOpacity
          style={[styles.actionBtn, busy && styles.actionBtnDisabled]}
          onPress={handleToggleWorkspace}
          disabled={busy}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color={COLORS.darkBg} size="small" />
          ) : (
            <>
              <Ionicons
                name="swap-horizontal"
                size={18}
                color={COLORS.darkBg}
              />
              <Text style={styles.actionBtnText}>
                {isMechanicMode
                  ? "Switch to Rider Mode"
                  : "Switch to Mechanic Mode"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {status === "none" && (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleOpenOnboarding}
          activeOpacity={0.85}
        >
          <Ionicons name="sparkles" size={16} color={COLORS.darkBg} />
          <Text style={styles.actionBtnText}>Apply as Mechanic</Text>
        </TouchableOpacity>
      )}

      {status === "pending" && (
        <TouchableOpacity
          style={[
            styles.actionBtn,
            styles.actionBtnSecondary,
            busy && styles.actionBtnDisabled,
          ]}
          onPress={handleRefreshStatus}
          disabled={busy}
          activeOpacity={0.85}
        >
          {busy ? (
            <ActivityIndicator color={COLORS.textLight} size="small" />
          ) : (
            <>
              <Ionicons name="refresh" size={16} color={COLORS.textLight} />
              <Text style={[styles.actionBtnText, styles.actionBtnTextLight]}>
                Check Verification Status
              </Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {status === "rejected" && (
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleOpenOnboarding}
          activeOpacity={0.85}
        >
          <Ionicons name="create-outline" size={18} color={COLORS.darkBg} />
          <Text style={styles.actionBtnText}>Edit & Resubmit Application</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
