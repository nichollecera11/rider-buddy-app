export type WorkspaceMode = "rider" | "mechanic";

export type MechanicVerificationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export interface UserCapabilities {
  is_admin: boolean;
  has_mechanic_profile: boolean;
  can_use_mechanic_mode: boolean;
  mechanic_verification_status: MechanicVerificationStatus;
  has_seller_profile: boolean;
  is_verified_seller: boolean;
}

export interface MechanicProfileSummary {
  id: number;
  shop_name: string | null;
  is_available: boolean;
  is_verified: boolean;
  verification_status: MechanicVerificationStatus;
  rejection_reason: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  capabilities?: UserCapabilities;
  mechanic_profile?: MechanicProfileSummary | null;
}
