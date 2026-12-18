import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { AppState } from "react-native";
import {
    fetchNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from "../api/notifications";
import { getRealtimeEcho } from "../services/realtime";
import {
    AppNotificationItem,
    NotificationBroadcastPayload,
} from "../types/notification";
import { useAuth } from "./AuthContext";

interface NotificationContextValue {
  notifications: AppNotificationItem[];
  unreadCount: number;
  loading: boolean;
  refreshNotifications: () => Promise<void>;
  markRead: (id: number) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue>({
  notifications: [],
  unreadCount: 0,
  loading: false,
  refreshNotifications: async () => {},
  markRead: async () => {},
  markAllRead: async () => {},
});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, token } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<AppNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetchNotifications({ per_page: 40 });
      setNotifications(res.data);
      setUnreadCount(res.meta.unread_count);
    } catch {
      // Non-fatal background sync
    } finally {
      setLoading(false);
    }
  }, [token]);

  const markRead = useCallback(
    async (id: number) => {
      let wasUnread = false;

      setNotifications((prev) =>
        prev.map((item) => {
          if (item.id === id && !item.is_read) {
            wasUnread = true;
            return {
              ...item,
              is_read: true,
              read_at: new Date().toISOString(),
            };
          }
          return item;
        }),
      );

      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      try {
        const res = await markNotificationRead(id);
        if (Number.isFinite(res.unread_count)) {
          setUnreadCount(res.unread_count);
        }
      } catch {
        // Revert via full refresh if request fails
        refreshNotifications();
      }
    },
    [refreshNotifications],
  );

  const markAllRead = useCallback(async () => {
    const nowIso = new Date().toISOString();
    setNotifications((prev) =>
      prev.map((item) =>
        item.is_read ? item : { ...item, is_read: true, read_at: nowIso },
      ),
    );
    setUnreadCount(0);

    try {
      await markAllNotificationsRead();
    } catch {
      refreshNotifications();
    }
  }, [refreshNotifications]);

  // Initial fetch on login + clear on logout
  useEffect(() => {
    if (token && user?.id) {
      refreshNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [token, user?.id, refreshNotifications]);

  // Real-time listener on shared private-user.{id} channel
  useEffect(() => {
    if (!token || !user?.id) return;

    const echo = getRealtimeEcho(token);
    if (!echo) return;

    const channel = echo.private(`user.${user.id}`);

    const handleNotificationReceived = (
      payload: NotificationBroadcastPayload,
    ) => {
      const incoming = payload?.notification;
      if (!incoming?.id) return;

      setNotifications((prev) => {
        const filtered = prev.filter((item) => item.id !== incoming.id);
        return [incoming, ...filtered];
      });

      if (typeof payload.unread_count === "number") {
        setUnreadCount(payload.unread_count);
      } else {
        setUnreadCount((prev) => prev + 1);
      }
    };

    channel.listen(".notification.received", handleNotificationReceived);

    return () => {
      // Stop only this listener so ChatContext's .message.sent stays active
      channel.stopListening(".notification.received");
    };
  }, [token, user?.id]);

  // Refresh when app returns to foreground
  useEffect(() => {
    if (!token) return;

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        refreshNotifications();
      }
    });

    return () => sub.remove();
  }, [token, refreshNotifications]);

  // Deep-link when tapping an app_notification push alert
  useEffect(() => {
    if (!token) return;

    const handleNotificationTap = (
      response: Notifications.NotificationResponse | null,
    ) => {
      if (!response) return;
      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;

      if (data?.type !== "app_notification") return;

      const notificationId = Number(data?.notification_id ?? 0);
      if (notificationId > 0) {
        markRead(notificationId);
      }

      const route =
        typeof data?.action_route === "string" && data.action_route.trim()
          ? data.action_route.trim()
          : "/notifications";

      router.push(route as never);
    };

    Notifications.getLastNotificationResponseAsync()
      .then(handleNotificationTap)
      .catch(() => {});

    const sub = Notifications.addNotificationResponseReceivedListener(
      handleNotificationTap,
    );

    return () => sub.remove();
  }, [token, router, markRead]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refreshNotifications,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
