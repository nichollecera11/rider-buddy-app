import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    AppState,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    fetchConversationById,
    fetchMessages,
    generateClientUuid,
    markConversationRead,
    normalizeMessage,
    sendChatMessage,
} from "../../api/chat";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import { getRealtimeEcho } from "../../services/realtime";
import { chatRoomStyles as styles } from "../../styles/chatRoom.styles";
import { ChatMessage, ConversationItem } from "../../types/chat";

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "RB";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatMessageTime(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function mergeMessages(
  existing: ChatMessage[],
  incoming: ChatMessage[],
): ChatMessage[] {
  const byKey = new Map<string, ChatMessage>();

  const makeKey = (msg: ChatMessage): string => {
    if (msg.client_uuid) return `uuid:${msg.client_uuid}`;
    return `id:${msg.id}`;
  };

  for (const msg of existing) {
    byKey.set(makeKey(msg), msg);
  }

  for (const next of incoming) {
    const key = makeKey(next);
    const prev = byKey.get(key);

    // Also replace any existing message matching the same positive server ID
    if (next.id > 0) {
      for (const [k, v] of byKey.entries()) {
        if (v.id === next.id && k !== key) {
          byKey.delete(k);
        }
      }
    }

    byKey.set(key, {
      ...next,
      local_status: next.id > 0 ? "sent" : next.local_status,
      local_attachment_uri:
        next.local_attachment_uri ?? prev?.local_attachment_uri ?? null,
    });
  }

  return Array.from(byKey.values()).sort((a, b) => {
    const tA = new Date(a.created_at).getTime();
    const tB = new Date(b.created_at).getTime();
    if (tA !== tB) return tA - tB;
    if (a.id > 0 && b.id > 0) return a.id - b.id;
    if (a.id < 0 && b.id > 0) return 1;
    if (a.id > 0 && b.id < 0) return -1;
    return a.id - b.id;
  });
}

export default function ChatRoomScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const router = useRouter();
  const { user, token } = useAuth();
  const { connectionState, refreshInbox, setUnreadTotal } = useChat();

  const convId = Number(conversationId);

  const [conversation, setConversation] = useState<ConversationItem | null>(
    null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const [draft, setDraft] = useState("");
  const [pendingPhotoUri, setPendingPhotoUri] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);
  const [lightboxIsLocal, setLightboxIsLocal] = useState(false);

  const listRef = useRef<FlatList<ChatMessage>>(null);
  const latestServerIdRef = useRef<number>(0);
  const prevConnectionRef = useRef(connectionState);

  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated });
    }, 60);
  }, []);

  const syncReadState = useCallback(async () => {
    if (!convId || Number.isNaN(convId)) return;
    try {
      const res = await markConversationRead(convId);
      setUnreadTotal(res.unread_total);
      void refreshInbox();
    } catch {
      // Non-fatal
    }
  }, [convId, refreshInbox, setUnreadTotal]);

  const loadInitial = useCallback(async () => {
    if (!convId || Number.isNaN(convId)) {
      setError("Invalid conversation.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [conv, history] = await Promise.all([
        fetchConversationById(convId),
        fetchMessages(convId, { limit: 40 }),
      ]);

      setConversation(conv);
      setMessages(history.data);
      setHasMore(Boolean(history.meta.has_more));

      const maxId = history.data.reduce(
        (acc, m) => (m.id > acc ? m.id : acc),
        0,
      );
      latestServerIdRef.current = maxId;

      void syncReadState();
      scrollToBottom(false);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      setError(
        status === 403
          ? "You do not have access to this conversation."
          : "Unable to load messages. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [convId, scrollToBottom, syncReadState]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  // Keep latestServerIdRef synced with state
  useEffect(() => {
    const maxId = messages.reduce((acc, m) => (m.id > acc ? m.id : acc), 0);
    if (maxId > latestServerIdRef.current) {
      latestServerIdRef.current = maxId;
    }
  }, [messages]);

  // Gap-sync missed messages after mobile signal drops or app switches
  const syncMissedMessages = useCallback(async () => {
    if (!convId || Number.isNaN(convId) || latestServerIdRef.current <= 0) {
      return;
    }
    try {
      const res = await fetchMessages(convId, {
        after_id: latestServerIdRef.current,
      });
      if (res.data.length > 0) {
        setMessages((prev) => mergeMessages(prev, res.data));
        scrollToBottom(true);
        void syncReadState();
      }
    } catch {
      // Non-fatal
    }
  }, [convId, scrollToBottom, syncReadState]);

  // Subscribe to private-conversation.{convId} for instant incoming messages
  useEffect(() => {
    if (!token || !convId || Number.isNaN(convId)) return;

    const echo = getRealtimeEcho(token);
    if (!echo) return;

    const channelName = `conversation.${convId}`;
    const channel = echo.private(channelName);

    const handleIncoming = (raw: { message?: ChatMessage } | ChatMessage) => {
      const payload =
        raw && typeof raw === "object" && "message" in raw && raw.message
          ? raw.message
          : (raw as ChatMessage);

      if (!payload?.id) return;

      const normalized = normalizeMessage(payload);
      setMessages((prev) => mergeMessages(prev, [normalized]));
      scrollToBottom(true);

      if (normalized.sender_id !== user?.id) {
        void syncReadState();
      }
    };

    channel.listen(".message.sent", handleIncoming);

    return () => {
      echo.leave(channelName);
    };
  }, [token, convId, user?.id, scrollToBottom, syncReadState]);

  // Trigger ?after_id= gap-sync when WebSocket reconnects
  useEffect(() => {
    if (
      prevConnectionRef.current !== "connected" &&
      connectionState === "connected"
    ) {
      void syncMissedMessages();
    }
    prevConnectionRef.current = connectionState;
  }, [connectionState, syncMissedMessages]);

  // Trigger ?after_id= gap-sync when app comes back to foreground
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void syncMissedMessages();
      }
    });
    return () => sub.remove();
  }, [syncMissedMessages]);

  const handleLoadOlder = async () => {
    if (loadingOlder || !hasMore) return;
    const oldest = messages.find((m) => m.id > 0);
    if (!oldest) return;

    setLoadingOlder(true);
    try {
      const res = await fetchMessages(convId, {
        limit: 40,
        before_id: oldest.id,
      });
      setMessages((prev) => mergeMessages(res.data, prev));
      setHasMore(Boolean(res.meta.has_more));
    } catch {
      Alert.alert("Could Not Load History", "Please try again.");
    } finally {
      setLoadingOlder(false);
    }
  };

  const pickPhoto = async (source: "camera" | "gallery") => {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Needed",
        `Please enable ${source === "camera" ? "camera" : "photo library"} access to send a photo.`,
      );
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.75,
            exif: false,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: false,
            quality: 0.75,
          });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setPendingPhotoUri(result.assets[0].uri);
    }
  };

  const handleAttachPress = () => {
    if (conversation?.is_locked) return;
    Alert.alert("Send a Photo", "Choose how to attach your photo", [
      { text: "Take Photo", onPress: () => void pickPhoto("camera") },
      { text: "Photo Library", onPress: () => void pickPhoto("gallery") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const dispatchMessage = async (params: {
    body: string | null;
    attachmentUri: string | null;
    clientUuid: string;
    isRetry?: boolean;
  }) => {
    if (!user?.id || !convId) return;

    if (!params.isRetry) {
      const optimistic: ChatMessage = {
        id: -Date.now(),
        conversation_id: convId,
        sender_id: user.id,
        sender: {
          id: user.id,
          name: user.name,
          avatar_path: null,
        },
        body: params.body,
        has_attachment: Boolean(params.attachmentUri),
        attachment_url: null,
        attachment_mime: params.attachmentUri ? "image/jpeg" : null,
        client_uuid: params.clientUuid,
        read_at: null,
        created_at: new Date().toISOString(),
        local_status: "sending",
        local_attachment_uri: params.attachmentUri,
      };

      setMessages((prev) => mergeMessages(prev, [optimistic]));
      scrollToBottom(true);
    } else {
      setMessages((prev) =>
        prev.map((m) =>
          m.client_uuid === params.clientUuid
            ? { ...m, local_status: "sending" }
            : m,
        ),
      );
    }

    setSending(true);
    try {
      const saved = await sendChatMessage(convId, {
        body: params.body,
        attachmentUri: params.attachmentUri,
        client_uuid: params.clientUuid,
      });

      setMessages((prev) =>
        mergeMessages(prev, [
          {
            ...saved,
            local_status: "sent",
            local_attachment_uri: params.attachmentUri,
          },
        ]),
      );
      void refreshInbox();
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { code?: string; message?: string } };
      };
      const code = apiErr?.response?.data?.code;
      const errMsg = apiErr?.response?.data?.message;

      if (code === "CONVERSATION_LOCKED") {
        setConversation((prev) => (prev ? { ...prev, is_locked: true } : prev));
        setMessages((prev) =>
          prev.filter((m) => m.client_uuid !== params.clientUuid),
        );
        Alert.alert(
          "Conversation Closed",
          errMsg || "This thread is now read-only.",
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.client_uuid === params.clientUuid
              ? { ...m, local_status: "failed" }
              : m,
          ),
        );
      }
    } finally {
      setSending(false);
    }
  };

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed && !pendingPhotoUri) return;
    if (conversation?.is_locked) return;

    const photoToSend = pendingPhotoUri;
    setDraft("");
    setPendingPhotoUri(null);

    void dispatchMessage({
      body: trimmed || null,
      attachmentUri: photoToSend,
      clientUuid: generateClientUuid(),
    });
  };

  const handleRetryMessage = (msg: ChatMessage) => {
    if (!msg.client_uuid) return;
    void dispatchMessage({
      body: msg.body,
      attachmentUri: msg.local_attachment_uri ?? null,
      clientUuid: msg.client_uuid,
      isRetry: true,
    });
  };

  const handleOpenContext = () => {
    if (!conversation) return;
    if (conversation.type === "consultation" && conversation.consultation_id) {
      router.push(`/consultation/${conversation.consultation_id}` as never);
    } else if (conversation.type === "marketplace" && conversation.part_id) {
      router.push(`/marketplace/${conversation.part_id}` as never);
    }
  };

  const openLightbox = (uri: string, isLocal: boolean) => {
    setLightboxUri(uri);
    setLightboxIsLocal(isLocal);
  };

  const participantName =
    conversation?.other_participant?.name || "Conversation";
  const participantRole = conversation?.other_participant?.role_label || "";
  const participantAvatar = conversation?.other_participant?.avatar_path;

  const canJumpToContext = Boolean(
    (conversation?.type === "consultation" && conversation.consultation_id) ||
    (conversation?.type === "marketplace" && conversation.part_id),
  );

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isMine = item.sender_id === user?.id;
    const isFailed = item.local_status === "failed";
    const isSending = item.local_status === "sending";

    const localUri = item.local_attachment_uri;
    const remoteUri = item.attachment_url;
    const hasImage = Boolean(localUri || (item.has_attachment && remoteUri));

    const imageSource = localUri
      ? { uri: localUri }
      : remoteUri
        ? {
            uri: remoteUri,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        : null;

    return (
      <View
        style={[
          styles.msgRow,
          isMine ? styles.msgRowMine : styles.msgRowTheirs,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleTheirs,
            isFailed && styles.bubbleFailed,
          ]}
        >
          {hasImage && imageSource ? (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() =>
                openLightbox(
                  localUri || (remoteUri as string),
                  Boolean(localUri),
                )
              }
              style={[
                styles.attachmentThumbWrap,
                !item.body && styles.attachmentThumbOnly,
              ]}
            >
              <Image
                source={imageSource}
                style={styles.attachmentThumb}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ) : null}

          {item.body ? (
            <Text
              style={isMine ? styles.bubbleTextMine : styles.bubbleTextTheirs}
            >
              {item.body}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            <Text style={isMine ? styles.metaTimeMine : styles.metaTimeTheirs}>
              {formatMessageTime(item.created_at)}
            </Text>

            {isMine ? (
              isSending ? (
                <Ionicons name="time-outline" size={12} color="#BFB5C9" />
              ) : isFailed ? (
                <Ionicons name="alert-circle" size={13} color={COLORS.danger} />
              ) : item.read_at ? (
                <Ionicons
                  name="checkmark-done"
                  size={14}
                  color={COLORS.primary}
                />
              ) : (
                <Ionicons name="checkmark" size={13} color="#BFB5C9" />
              )
            ) : null}
          </View>

          {isFailed ? (
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => handleRetryMessage(item)}
            >
              <Ionicons name="refresh" size={12} color="#FFB4AB" />
              <Text style={styles.retryBtnText}>Failed • Tap to retry</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace("/chat" as never)
            }
            accessibilityLabel="Back to messages"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textLight} />
          </TouchableOpacity>

          <View style={styles.headerAvatar}>
            {participantAvatar ? (
              <Image
                source={{ uri: participantAvatar }}
                style={styles.headerAvatarImg}
              />
            ) : (
              <Text style={styles.headerAvatarInitials}>
                {getInitials(participantName)}
              </Text>
            )}
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.headerName} numberOfLines={1}>
              {participantName}
            </Text>
            <View style={styles.headerMetaRow}>
              <View
                style={[
                  styles.liveDot,
                  connectionState === "connected" && styles.liveDotConnected,
                  connectionState === "connecting" && styles.liveDotConnecting,
                ]}
              />
              <Text style={styles.headerRole} numberOfLines={1}>
                {participantRole ? `${participantRole} • ` : ""}
                {connectionState === "connected"
                  ? "Live"
                  : connectionState === "connecting"
                    ? "Reconnecting..."
                    : "Tap refresh if offline"}
              </Text>
            </View>
          </View>
        </View>

        {/* Linked Context Banner */}
        {conversation ? (
          <View style={styles.contextBar}>
            <View style={styles.contextLeft}>
              <View style={styles.contextIconBox}>
                <Ionicons
                  name={
                    conversation.type === "consultation"
                      ? "build-outline"
                      : "storefront-outline"
                  }
                  size={17}
                  color={COLORS.accentPurple}
                />
              </View>
              <View style={styles.contextTextWrap}>
                <Text style={styles.contextTitle} numberOfLines={1}>
                  {conversation.context.title}
                </Text>
                {conversation.context.subtitle ? (
                  <Text style={styles.contextSubtitle} numberOfLines={1}>
                    {conversation.context.subtitle}
                  </Text>
                ) : null}
              </View>
            </View>

            {canJumpToContext ? (
              <TouchableOpacity
                style={styles.contextLinkPill}
                onPress={handleOpenContext}
              >
                <Text style={styles.contextLinkText}>View</Text>
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={COLORS.accentPurple}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* Body */}
        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.accentPurple} />
            <Text style={styles.centerStateText}>Loading conversation...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Ionicons
              name="cloud-offline-outline"
              size={38}
              color={COLORS.textMuted}
            />
            <Text style={styles.centerStateText}>{error}</Text>
            <TouchableOpacity style={styles.reloadBtn} onPress={loadInitial}>
              <Text style={styles.reloadBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) =>
                item.client_uuid ? `u-${item.client_uuid}` : `m-${item.id}`
              }
              renderItem={renderMessage}
              contentContainerStyle={styles.messagesList}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              ListHeaderComponent={
                hasMore ? (
                  <TouchableOpacity
                    style={styles.loadMoreBtn}
                    onPress={handleLoadOlder}
                    disabled={loadingOlder}
                  >
                    {loadingOlder ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.accentPurple}
                      />
                    ) : (
                      <Ionicons
                        name="arrow-up-circle-outline"
                        size={15}
                        color={COLORS.accentPurple}
                      />
                    )}
                    <Text style={styles.loadMoreText}>
                      {loadingOlder ? "Loading..." : "Load earlier messages"}
                    </Text>
                  </TouchableOpacity>
                ) : undefined
              }
              ListEmptyComponent={
                <View style={styles.emptyChatWrap}>
                  <Ionicons
                    name="chatbubble-outline"
                    size={30}
                    color={COLORS.accentPurple}
                  />
                  <Text style={styles.emptyChatText}>
                    Start the conversation below. You can send photos of a flat
                    tire, damaged part, or landmark to help coordinate faster.
                  </Text>
                </View>
              }
            />

            {/* Pending Photo Strip */}
            {pendingPhotoUri && !conversation?.is_locked ? (
              <View style={styles.pendingStrip}>
                <Image
                  source={{ uri: pendingPhotoUri }}
                  style={styles.pendingThumb}
                />
                <View style={styles.pendingInfo}>
                  <Text style={styles.pendingTitle}>Photo ready to send</Text>
                  <Text style={styles.pendingHint}>
                    Compressed automatically for fast 4G upload
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.pendingRemoveBtn}
                  onPress={() => setPendingPhotoUri(null)}
                >
                  <Ionicons name="close" size={16} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Composer or Locked Read-Only Banner */}
            {conversation?.is_locked ? (
              <View style={styles.lockedBanner}>
                <Ionicons
                  name="lock-closed-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
                <Text style={styles.lockedBannerText}>
                  This conversation is closed and read-only.
                </Text>
              </View>
            ) : (
              <View style={styles.composerWrap}>
                <TouchableOpacity
                  style={styles.mediaBtn}
                  onPress={handleAttachPress}
                  accessibilityLabel="Attach photo"
                >
                  <Ionicons
                    name="camera-outline"
                    size={21}
                    color={COLORS.accentPurple}
                  />
                </TouchableOpacity>

                <TextInput
                  style={styles.inputBox}
                  placeholder="Type a message..."
                  placeholderTextColor={COLORS.textMuted}
                  value={draft}
                  onChangeText={setDraft}
                  multiline
                  maxLength={2000}
                />

                <TouchableOpacity
                  style={[
                    styles.sendBtn,
                    ((!draft.trim() && !pendingPhotoUri) || sending) &&
                      styles.sendBtnDisabled,
                  ]}
                  onPress={handleSend}
                  disabled={(!draft.trim() && !pendingPhotoUri) || sending}
                  accessibilityLabel="Send message"
                >
                  {sending ? (
                    <ActivityIndicator size="small" color={COLORS.darkBg} />
                  ) : (
                    <Ionicons name="send" size={18} color={COLORS.darkBg} />
                  )}
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* Fullscreen Private Photo Lightbox */}
        <Modal
          visible={Boolean(lightboxUri)}
          transparent
          animationType="fade"
          onRequestClose={() => setLightboxUri(null)}
        >
          <View style={styles.lightboxBackdrop}>
            <TouchableOpacity
              style={styles.lightboxCloseBtn}
              onPress={() => setLightboxUri(null)}
              accessibilityLabel="Close photo"
            >
              <Ionicons name="close" size={24} color={COLORS.textLight} />
            </TouchableOpacity>

            {lightboxUri ? (
              <Image
                source={
                  lightboxIsLocal
                    ? { uri: lightboxUri }
                    : {
                        uri: lightboxUri,
                        headers: token
                          ? { Authorization: `Bearer ${token}` }
                          : undefined,
                      }
                }
                style={styles.lightboxImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
