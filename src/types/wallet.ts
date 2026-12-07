export type WalletTransactionType =
  | "bonus"
  | "topup"
  | "commission_deduction"
  | "refund"
  | "admin_adjustment";

export type TopupRequestStatus = "pending" | "approved" | "rejected";

export interface MechanicWalletSummary {
  balance: number;
  total_topups: number;
  total_fees_deducted: number;
  is_frozen: boolean;
  can_go_online: boolean;
  min_online_balance: number;
  commission_rate: number;
}

export interface WalletTransaction {
  id: number;
  type: WalletTransactionType;
  amount: string | number;
  balance_after: string | number;
  reference_type: string | null;
  reference_id: number | null;
  notes: string | null;
  created_at: string;
}

export interface WalletTopupRequest {
  id: number;
  amount: string | number;
  gcash_reference_no: string;
  status: TopupRequestStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface MechanicWalletResponse {
  wallet: MechanicWalletSummary;
  transactions: WalletTransaction[];
  topup_requests: WalletTopupRequest[];
}

export interface SubmitTopupPayload {
  amount: number;
  gcash_reference_no: string;
  receipt_image: {
    uri: string;
    name: string;
    type: string;
  };
}
