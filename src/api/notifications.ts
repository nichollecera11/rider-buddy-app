import {
    AppNotificationItem,
    NotificationCategory,
    NotificationsListResponse,
} from "../types/notification";
import client from "./client";

export async function fetchNotifications(params?: {
  category?: NotificationCategory;
  page?: number;
  per_page?: number;
}): Promise<NotificationsListResponse> {
  const response = await client.get("/notifications", { params });
  const rows: AppNotificationItem[] = Array.isArray(response.data?.data)
    ? response.data.data
    : [];

  return {
    data: rows,
    meta: {
      unread_count: Number(response.data?.meta?.unread_count ?? 0),
      current_page: Number(response.data?.meta?.current_page ?? 1),
      last_page: Number(response.data?.meta?.last_page ?? 1),
      total: Number(response.data?.meta?.total ?? rows.length),
    },
  };
}

export async function fetchUnreadNotificationCount(): Promise<number> {
  const response = await client.get("/notifications/unread-count");
  return Number(
    response.data?.data?.unread_count ??
      response.data?.meta?.unread_count ??
      response.data?.unread_count ??
      0,
  );
}

export async function markNotificationRead(
  notificationId: number,
): Promise<{ notification: AppNotificationItem | null; unread_count: number }> {
  const response = await client.patch(`/notifications/${notificationId}/read`);
  return {
    notification: response.data?.data ?? null,
    unread_count: Number(
      response.data?.meta?.unread_count ??
        response.data?.data?.unread_count ??
        0,
    ),
  };
}

export async function markAllNotificationsRead(): Promise<{
  unread_count: number;
}> {
  const response = await client.post("/notifications/read-all");
  return {
    unread_count: Number(response.data?.meta?.unread_count ?? 0),
  };
}
