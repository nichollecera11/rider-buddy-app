import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { AppState } from "react-native";
import { fetchConversations, normalizeMessage } from "../api/chat";
import {
    cleanupDevicePushToken,
    registerForExpoPushNotifications,
} from "../services/notifications";
import {
    disconnectRealtime,
    getRealtimeEcho,
    RealtimeConnectionState,
    subscribeRealtimeState,
} from "../services/realtime";
import { ChatMessage, ConversationItem } from "../types/chat";
import { useAuth } from "./AuthContext";

interface ChatContextValue {
  conversations: ConversationItem[];
  unreadTotal: number;
  connectionState: RealtimeConnectionState;
  refreshInbox: () => Promise<void>;
  setUnreadTotal: React.Dispatch<React.SetStateAction<number>>;
}

const ChatContext = createContext<ChatContextValue>({
  conversations: [],
  unreadTotal: 0,
  connectionState: "disabled",
  refreshInbox: async () => {},
  setUnreadTotal: () => {},
});

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, token } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [unreadTotal, setUnreadTotal] = useState<number>(0);
  const [connectionState, setConnectionState] =
    useState<RealtimeConnectionState>("disabled");

  const prevTokenRef = useRef<string | null>(null);

  const refreshInbox = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetchConversations();
      setConversations(res.data);
      setUnreadTotal(res.meta.unread_total);
    } catch {
      // Non-fatal background refresh
    }
  }, [token]);

  // Track WebSocket connection state
  useEffect(() => {
    return subscribeRealtimeState(setConnectionState);
  }, []);

  // Push token registration on login + cleanup on logout
  useEffect(() => {
    if (token && user?.id) {
      prevTokenRef.current = token;
      refreshInbox();
      registerForExpoPushNotifications().catch(() => {});
    } else {
      if (prevTokenRef.current) {
        cleanupDevicePushToken();
        prevTokenRef.current = null;
      }
      disconnectRealtime();
      setConversations([]);
      setUnreadTotal(0);
    }
  }, [token, user?.id, refreshInbox]);

  // Subscribe to personal user.{id} channel for live inbox updates & badge counts
  useEffect(() => {
    if (!token || !user?.id) return;

    const echo = getRealtimeEcho(token);
    if (!echo) return;

    const channelName = `user.${user.id}`;
    const channel = echo.private(channelName);

    const handleIncoming = (raw: { message?: ChatMessage } | ChatMessage) => {
      const msg =
        "message" in raw && raw.message ? raw.message : (raw as ChatMessage);
      if (!msg?.id) return;
      normalizeMessage(msg);
      refreshInbox();
    };

    channel.listen(".message.sent", handleIncoming);

    return () => {
      echo.leave(channelName);
    };
  }, [token, user?.id, refreshInbox]);

  // Refresh inbox whenever app returns to foreground (catches any missed events)
  useEffect(() => {
    if (!token) return;

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        refreshInbox();
      }
    });

    return () => sub.remove();
  }, [token, refreshInbox]);

  // Deep-link when user taps a push notification (foreground, background, or cold start)
  useEffect(() => {
    if (!token) return;

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null,
    ) => {
      if (!response) return;
      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;
      const conversationId = Number(data?.conversation_id ?? 0);

      if (data?.type === "chat_message" && conversationId > 0) {
        router.push(`/chat/${conversationId}` as never);
      }
    };

    Notifications.getLastNotificationResponseAsync()
      .then(handleNotificationResponse)
      .catch(() => {});

    const sub = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

    return () => sub.remove();
  }, [token, router]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        unreadTotal,
        connectionState,
        refreshInbox,
        setUnreadTotal,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
