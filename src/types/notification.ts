export type NotificationCategory = "emergency" | "kyc" | "system";

export interface AppNotificationItem {
  id: number;
  category: NotificationCategory;
  type: string;
  title: string;
  body: string;
  action_route: string | null;
  meta: Record<string, unknown>;
  read_at: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsListResponse {
  data: AppNotificationItem[];
  meta: {
    unread_count: number;
    current_page: number;
    last_page: number;
    total: number;
  };
}

export interface NotificationBroadcastPayload {
  notification: AppNotificationItem;
  unread_count: number;
}
