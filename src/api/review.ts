import type {
    CreateReviewPayload,
    PaginatedReviews,
    Review,
    UpdateReviewPayload,
} from "../types/review";
import client from "./client";

const MECHANIC_REVIEWABLE_TYPE = "App\\Models\\Mechanic";

export const reviewApi = {
  async listForMechanic(
    mechanicId: number,
    page = 1,
  ): Promise<PaginatedReviews> {
    const response = await client.get("/reviews", {
      params: {
        type: MECHANIC_REVIEWABLE_TYPE,
        reviewable_id: mechanicId,
        page,
      },
    });
    return response.data.data as PaginatedReviews;
  },

  async create(payload: CreateReviewPayload): Promise<Review> {
    const response = await client.post("/reviews", {
      consultation_id: payload.consultation_id,
      rating: payload.rating,
      headline: payload.headline?.trim() || null,
      comment: payload.comment?.trim() || null,
    });
    return response.data.data as Review;
  },

  async update(
    reviewId: number,
    payload: UpdateReviewPayload,
  ): Promise<Review> {
    const response = await client.patch(`/reviews/${reviewId}`, {
      ...(payload.rating !== undefined ? { rating: payload.rating } : {}),
      ...(payload.headline !== undefined
        ? { headline: payload.headline?.trim() || null }
        : {}),
      ...(payload.comment !== undefined
        ? { comment: payload.comment?.trim() || null }
        : {}),
    });
    return response.data.data as Review;
  },

  async remove(reviewId: number): Promise<void> {
    await client.delete(`/reviews/${reviewId}`);
  },
};
