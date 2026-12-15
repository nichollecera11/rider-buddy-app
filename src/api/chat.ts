import * as ImageManipulator from "expo-image-manipulator";
import {
    ChatMessage,
    ConversationItem,
    ConversationsListResponse,
    ConversationType,
    MessagesListResponse,
} from "../types/chat";
import client from "./client";
import { resolveMediaUrl } from "./profile";

export function generateClientUuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizeAvatar(path?: string | null): string | null {
  if (!path) return null;
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("/")
  ) {
    return resolveMediaUrl(path);
  }
  return resolveMediaUrl(`/storage/${path.replace(/^\/+/, "")}`);
}

export function normalizeConversation(raw: ConversationItem): ConversationItem {
  return {
    ...raw,
    other_participant: raw.other_participant
      ? {
          ...raw.other_participant,
          avatar_path: normalizeAvatar(raw.other_participant.avatar_path),
        }
      : null,
  };
}

export function normalizeMessage(raw: ChatMessage): ChatMessage {
  return {
    ...raw,
    attachment_url: resolveMediaUrl(raw.attachment_url),
    sender: raw.sender
      ? {
          ...raw.sender,
          avatar_path: normalizeAvatar(raw.sender.avatar_path),
        }
      : null,
  };
}

export async function fetchConversations(
  type?: ConversationType,
): Promise<ConversationsListResponse> {
  const params = type ? { type } : undefined;
  const response = await client.get("/conversations", { params });
  const rows: ConversationItem[] = Array.isArray(response.data?.data)
    ? response.data.data
    : [];

  return {
    data: rows.map(normalizeConversation),
    meta: {
      unread_total: Number(response.data?.meta?.unread_total ?? 0),
    },
  };
}

export async function fetchConversationById(
  conversationId: number | string,
): Promise<ConversationItem> {
  const response = await client.get(`/conversations/${conversationId}`);
  return normalizeConversation(response.data.data);
}

export async function openConsultationConversation(
  consultationId: number | string,
): Promise<ConversationItem> {
  const response = await client.post(
    `/conversations/consultation/${consultationId}`,
  );
  return normalizeConversation(response.data.data);
}

export async function openMarketplaceConversation(payload: {
  part_id?: number;
  seller_id?: number;
}): Promise<ConversationItem> {
  const response = await client.post("/conversations/marketplace", payload);
  return normalizeConversation(response.data.data);
}

export async function markConversationRead(
  conversationId: number | string,
): Promise<{ updated_count: number; unread_total: number }> {
  const response = await client.post(`/conversations/${conversationId}/read`);
  return {
    updated_count: Number(response.data?.data?.updated_count ?? 0),
    unread_total: Number(response.data?.data?.unread_total ?? 0),
  };
}

export async function fetchMessages(
  conversationId: number | string,
  params?: { limit?: number; before_id?: number; after_id?: number },
): Promise<MessagesListResponse> {
  const response = await client.get(
    `/conversations/${conversationId}/messages`,
    { params },
  );
  const rows: ChatMessage[] = Array.isArray(response.data?.data)
    ? response.data.data
    : [];

  return {
    data: rows.map(normalizeMessage),
    meta: response.data?.meta ?? {
      mode: params?.after_id ? "after" : "history",
      has_more: false,
    },
  };
}

export async function compressChatImage(uri: string): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1280 } }],
      { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG },
    );
    return result.uri;
  } catch {
    return uri;
  }
}

export async function sendChatMessage(
  conversationId: number | string,
  payload: {
    body?: string | null;
    attachmentUri?: string | null;
    client_uuid: string;
  },
): Promise<ChatMessage> {
  if (payload.attachmentUri) {
    const compressedUri = await compressChatImage(payload.attachmentUri);
    const formData = new FormData();

    if (payload.body?.trim()) {
      formData.append("body", payload.body.trim());
    }
    formData.append("client_uuid", payload.client_uuid);
    formData.append("attachment", {
      uri: compressedUri,
      name: `chat_${Date.now()}.jpg`,
      type: "image/jpeg",
    } as unknown as Blob);

    const response = await client.post(
      `/conversations/${conversationId}/messages`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 45000,
      },
    );

    return normalizeMessage(response.data.data);
  }

  const response = await client.post(
    `/conversations/${conversationId}/messages`,
    {
      body: payload.body?.trim() || null,
      client_uuid: payload.client_uuid,
    },
  );

  return normalizeMessage(response.data.data);
}

export async function registerDevicePushToken(payload: {
  expo_push_token: string;
  platform: "android" | "ios" | "unknown";
  device_name?: string | null;
}): Promise<void> {
  await client.post("/device-tokens", payload);
}

export async function unregisterDevicePushToken(
  expoPushToken: string,
): Promise<void> {
  await client.delete("/device-tokens", {
    data: { expo_push_token: expoPushToken },
  });
}
