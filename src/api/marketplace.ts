import {
  ApplyPartnerShopPayload,
  CreatePartOrderPayload,
  ListingSourceFilter,
  ListingTypeFilter,
  MarketplaceBrand,
  MarketplaceCategory,
  MarketplacePart,
  MyListingsResponse,
  PartOrder,
  PartnerSeller,
} from "../types/marketplace";
import api from "./client";
import { resolveMediaUrl } from "./profile";

export interface PartsQueryParams {
  listing_type?: ListingTypeFilter;
  search?: string;
  category_id?: number | null;
  brand_id?: number | null;
  seller_id?: number | null;
  motorcycle_id?: number | null;
  listing_source?: ListingSourceFilter;
  is_open_for_swap?: boolean;
  only_fits?: boolean;
  in_stock?: boolean;
  page?: number;
  per_page?: number;
}

function normalizePart(raw: MarketplacePart): MarketplacePart {
  return {
    ...raw,
    main_image: resolveMediaUrl(raw.main_image),
    images: Array.isArray(raw.images)
      ? raw.images.map((img) => ({
          ...img,
          url: resolveMediaUrl(img.url) ?? img.url,
        }))
      : [],
    seller_info: raw.seller_info
      ? {
          ...raw.seller_info,
          avatar_url: resolveMediaUrl(raw.seller_info.avatar_url),
        }
      : null,
  };
}

export async function fetchParts(
  params: PartsQueryParams = {},
): Promise<MarketplacePart[]> {
  const cleanParams: Record<string, string | number | boolean> = {};

  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.category_id) cleanParams.category_id = params.category_id;
  if (params.brand_id) cleanParams.brand_id = params.brand_id;
  if (params.seller_id) cleanParams.seller_id = params.seller_id;
  if (params.motorcycle_id) cleanParams.motorcycle_id = params.motorcycle_id;
  if (params.listing_source && params.listing_source !== "all") {
    cleanParams.listing_source = params.listing_source;
  }
  if (params.listing_type && params.listing_type !== "all") {
    cleanParams.listing_type = params.listing_type;
  }
  if (params.is_open_for_swap) cleanParams.is_open_for_swap = 1;
  if (params.only_fits) cleanParams.only_fits = 1;
  if (params.in_stock) cleanParams.in_stock = 1;
  if (params.page) cleanParams.page = params.page;
  cleanParams.per_page = params.per_page ?? 30;

  const response = await api.get("/parts", { params: cleanParams });
  const payload = response.data;
  const rows: MarketplacePart[] = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  return rows.map(normalizePart);
}

export async function fetchPartById(
  partId: number | string,
  motorcycleId?: number | null,
): Promise<MarketplacePart> {
  const params = motorcycleId ? { motorcycle_id: motorcycleId } : undefined;
  const response = await api.get(`/parts/${partId}`, { params });
  const raw: MarketplacePart = response.data?.data ?? response.data;
  return normalizePart(raw);
}

export async function fetchCategories(): Promise<MarketplaceCategory[]> {
  const response = await api.get("/categories");
  const payload = response.data;

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

export async function fetchBrands(): Promise<MarketplaceBrand[]> {
  const response = await api.get("/brands");
  const payload = response.data;

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

export async function fetchMyListings(
  status?: "available" | "sold",
): Promise<MyListingsResponse> {
  const params = status ? { status } : undefined;
  const response = await api.get("/my-listings", { params });
  const rows: MarketplacePart[] = Array.isArray(response.data?.data)
    ? response.data.data
    : [];

  return {
    data: rows.map(normalizePart),
    meta: response.data?.meta ?? {
      seller_type: "none",
      active_count: rows.filter((r) => r.status === "available").length,
      max_active_listings: 5,
      is_unlimited: false,
      can_post: false,
    },
  };
}

export async function createPartListing(
  formData: FormData,
): Promise<MarketplacePart> {
  const response = await api.post("/parts", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 45000,
  });
  return normalizePart(response.data?.data ?? response.data);
}

export async function updatePartListing(
  partId: number | string,
  formData: FormData,
): Promise<MarketplacePart> {
  const response = await api.post(`/parts/${partId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 45000,
  });
  return normalizePart(response.data?.data ?? response.data);
}

export async function updatePartListingStatus(
  partId: number,
  status: "available" | "sold",
): Promise<MarketplacePart> {
  const response = await api.patch(`/parts/${partId}/status`, { status });
  return normalizePart(response.data?.data ?? response.data);
}

export async function deletePartListing(partId: number): Promise<void> {
  await api.delete(`/parts/${partId}`);
}

export async function fetchPartnerSellers(params?: {
  search?: string;
  lat?: number;
  lng?: number;
}): Promise<PartnerSeller[]> {
  const response = await api.get("/sellers", { params });
  const paginated = response.data?.data;

  if (Array.isArray(paginated?.data)) return paginated.data;
  if (Array.isArray(paginated)) return paginated;
  return [];
}

export async function applyPartnerShop(
  payload: ApplyPartnerShopPayload,
): Promise<{ seller: PartnerSeller; upgraded: boolean; message: string }> {
  const response = await api.post("/sellers", payload);
  return {
    seller: response.data?.data ?? response.data,
    upgraded: Boolean(response.data?.upgraded),
    message:
      response.data?.message ??
      "Partner shop application submitted for review.",
  };
}

export async function fetchPartOrders(status?: string): Promise<PartOrder[]> {
  const params = status && status !== "all" ? { status } : undefined;
  const response = await api.get("/part-orders", { params });
  const payload = response.data;

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload)) return payload;
  return [];
}

export async function createPartOrder(
  payload: CreatePartOrderPayload,
): Promise<PartOrder> {
  const response = await api.post("/part-orders", payload);
  return response.data?.data ?? response.data;
}

export async function cancelPartOrder(
  orderId: number,
  reason?: string,
): Promise<PartOrder> {
  const response = await api.patch(`/part-orders/${orderId}/cancel`, {
    reason: reason?.trim() || "Cancelled by rider",
  });
  return response.data?.data ?? response.data;
}
