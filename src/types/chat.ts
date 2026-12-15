export type ConversationType = "consultation" | "marketplace";

export interface ChatParticipant {
  id: number;
  name: string;
  avatar_path: string | null;
  role_label: string;
}

export interface ConversationContextInfo {
  title: string;
  subtitle: string | null;
  status: string | null;
  price?: number | null;
}

export interface ConversationItem {
  id: number;
  type: ConversationType;
  consultation_id: number | null;
  seller_id: number | null;
  part_id: number | null;
  other_participant: ChatParticipant | null;
  context: ConversationContextInfo;
  last_message_preview: string | null;
  last_message_at: string | null;
  unread_count: number;
  is_locked: boolean;
  created_at: string | null;
}

export interface ChatSender {
  id: number;
  name: string;
  avatar_path: string | null;
}

export type MessageDeliveryStatus = "sending" | "sent" | "failed";

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender: ChatSender | null;
  body: string | null;
  has_attachment: boolean;
  attachment_url: string | null;
  attachment_mime: string | null;
  client_uuid: string | null;
  read_at: string | null;
  created_at: string;

  // Client-only optimistic UI state
  local_status?: MessageDeliveryStatus;
  local_attachment_uri?: string | null;
}

export interface ConversationsListResponse {
  data: ConversationItem[];
  meta: {
    unread_total: number;
  };
}

export interface MessagesListResponse {
  data: ChatMessage[];
  meta: {
    mode: "history" | "after";
    has_more: boolean;
    oldest_id?: number | null;
    newest_id?: number | null;
  };
}

export interface MessageBroadcastPayload {
  message: ChatMessage;
  conversation_id: number;
  sender_id?: number;
}
