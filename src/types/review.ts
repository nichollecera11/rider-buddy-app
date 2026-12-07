export interface ReviewImage {
  id: number;
  path: string;
  url?: string | null;
  is_primary?: boolean;
}

export interface ReviewAuthor {
  id: number;
  name: string;
}

export interface Review {
  id: number;
  user_id: number;
  consultation_id: number;
  reviewable_id: number;
  reviewable_type: string;
  rating: number;
  headline?: string | null;
  comment?: string | null;
  is_visible?: boolean;
  created_at?: string;
  updated_at?: string;
  user?: ReviewAuthor | null;
  images?: ReviewImage[];
}

export interface PaginatedReviews {
  data: Review[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CreateReviewPayload {
  consultation_id: number;
  rating: number;
  headline?: string | null;
  comment?: string | null;
}

export interface UpdateReviewPayload {
  rating?: number;
  headline?: string | null;
  comment?: string | null;
}
