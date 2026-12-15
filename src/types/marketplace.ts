import type { SellerType } from "./auth";

export type ListingSourceFilter = "all" | "official" | "rider";

export type ListingType = "part" | "motorcycle";
export type ListingTypeFilter = "all" | "part" | "motorcycle";
export type MotorcycleTransmission = "automatic" | "manual" | "semi_automatic";
export type PapersStatus =
  | "complete_or_cr"
  | "open_deed"
  | "registered"
  | "for_renewal"
  | "no_papers";

export interface VerifiedGarageBikeSummary {
  id: number;
  has_verified_lto: boolean;
  lto_expiry: string | null;
  service_logs_count: number;
  personal_logs_count: number;
}

export interface MotorcycleSpecs {
  year_model: number | null;
  odometer_km: number | null;
  engine_cc: number | null;
  transmission: MotorcycleTransmission | null;
  papers_status: PapersStatus | null;
  user_motorcycle_id: number | null;
  verified_garage_bike: VerifiedGarageBikeSummary | null;
}

export interface PartPrice {
  raw: number;
  formatted: string;
}

export interface PartImage {
  id: number;
  url: string;
  is_primary?: boolean;
}

export interface PartCompatibilityRule {
  id: number;
  brand_id: number | null;
  brand_name: string | null;
  model_keyword: string | null;
  engine_capacity_min: number | null;
  engine_capacity_max: number | null;
}

export interface PartSellerInfo {
  id: number;
  user_id?: number;
  seller_type?: SellerType | string;
  shop_name: string;
  location: string | null;
  contact_number: string | null;
  is_verified: boolean;
  is_official_store: boolean;
  is_featured: boolean;
  has_delivery: boolean;
  is_verified_rider?: boolean;
  avatar_url?: string | null;
}

export interface MarketplacePart {
  id: number;
  seller_id: number;
  category_id: number | null;
  listing_type?: ListingType;
  motorcycle_specs?: MotorcycleSpecs | null;
  brand_id: number;
  part_name: string;
  part_number: string | null;
  slug: string;
  type: "original" | "replacement" | "aftermarket" | string;
  price: PartPrice;
  condition: string;
  condition_raw?: "new" | "used" | string;
  status: "available" | "sold" | string;
  stock: number;
  in_stock: boolean;
  is_negotiable: boolean;
  is_universal: boolean;
  is_open_for_swap?: boolean;
  swap_preferences?: string | null;
  dimensions?: string | null;
  location?: string | null;
  oem_compatibility: string | null;
  description: string | null;
  main_image: string | null;
  images: PartImage[];
  listing_source?: "partner_shop" | "rider";
  checkout_supported?: boolean;
  fits_garage_bike: boolean | null;
  compatibilities?: PartCompatibilityRule[];
  seller_info: PartSellerInfo | null;
  brand: string | null;
  category: string | null;
  posted_at: string | null;
}

export interface MarketplaceCategory {
  id: number;
  name: string;
  slug: string;
  image?: string | null;
}

export interface MarketplaceBrand {
  id: number;
  name: string;
  slug?: string;
}

export interface MyListingsMeta {
  seller_type: SellerType | string;
  active_count: number;
  max_active_listings: number | null;
  is_unlimited: boolean;
  can_post: boolean;
}

export interface MyListingsResponse {
  data: MarketplacePart[];
  meta: MyListingsMeta;
}

export interface PartnerSeller {
  id: number;
  user_id: number;
  seller_type?: SellerType | string;
  shop_name: string;
  address: string;
  contact_number: string;
  has_delivery: boolean;
  description: string | null;
  is_24_7: boolean;
  is_verified: boolean;
  is_official_store: boolean;
  is_featured: boolean;
  verification_status?: string;
  distance?: number;
}

export type FulfillmentType = "pickup" | "mechanic_install";

export type PartOrderStatus =
  | "pending"
  | "confirmed"
  | "ready"
  | "completed"
  | "cancelled";

export interface PartOrderItem {
  id: number;
  part_id: number | null;
  part_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  main_image: string | null;
}

export interface PartOrder {
  id: number;
  order_number: string;
  status: PartOrderStatus;
  fulfillment_type: FulfillmentType;
  subtotal: number;
  platform_commission_rate: number;
  platform_commission_amount: number;
  total_amount: number;
  formatted_total: string;
  notes: string | null;
  cancelled_reason: string | null;
  can_cancel: boolean;
  seller: {
    id: number;
    shop_name: string;
    address: string;
    contact_number: string;
    is_verified: boolean;
  } | null;
  motorcycle: {
    id: number;
    brand: string | null;
    model: string | null;
    plate_number: string | null;
  } | null;
  items: PartOrderItem[];
  cancelled_at: string | null;
  completed_at: string | null;
  created_at: string | null;
  created_at_human: string | null;
}

export interface CreatePartOrderPayload {
  fulfillment_type: FulfillmentType;
  user_motorcycle_id?: number | null;
  notes?: string;
  items: {
    part_id: number;
    quantity: number;
  }[];
}

export interface ApplyPartnerShopPayload {
  shop_name: string;
  address: string;
  contact_number: string;
  business_permit_no: string;
  description?: string;
  has_delivery: boolean;
  is_24_7: boolean;
}
