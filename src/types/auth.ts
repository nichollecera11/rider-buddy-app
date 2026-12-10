export type WorkspaceMode = "rider" | "mechanic";

export type MechanicVerificationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export type RiderVerificationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export type SellerType = "none" | "personal" | "partner_shop";

export type SellerVerificationStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected";

export interface UserCapabilities {
  is_admin: boolean;
  has_completed_profile: boolean;
  is_verified_rider: boolean;
  rider_verification_status: RiderVerificationStatus;
  can_post_marketplace_listing: boolean;
  has_mechanic_profile: boolean;
  can_use_mechanic_mode: boolean;
  mechanic_verification_status: MechanicVerificationStatus;
  has_seller_profile: boolean;
  is_verified_seller: boolean;
  seller_type: SellerType;
  seller_verification_status: SellerVerificationStatus;
  is_official_partner_shop: boolean;
  can_apply_partner_shop: boolean;
}

export interface RiderVerificationSummary {
  status: RiderVerificationStatus;
  gov_id_type: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  has_submitted_documents: boolean;
}

export interface MechanicProfileSummary {
  id: number;
  shop_name: string | null;
  is_available: boolean;
  is_verified: boolean;
  verification_status: MechanicVerificationStatus;
  rejection_reason: string | null;
}

export interface SellerProfileSummary {
  id: number;
  seller_type: SellerType;
  shop_name: string | null;
  address: string | null;
  contact_number: string | null;
  is_verified: boolean;
  is_official_store: boolean;
  verification_status: SellerVerificationStatus;
  rejection_reason: string | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
  role: string;
  is_active: boolean;
  capabilities?: UserCapabilities;
  rider_verification?: RiderVerificationSummary | null;
  mechanic_profile?: MechanicProfileSummary | null;
  seller_profile?: SellerProfileSummary | null;
}
