import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { reviewApi } from "../api/review";
import { COLORS } from "../constants/theme";
import { sheetStyles as styles } from "../styles/mechanicReviewsSheet.styles";
import type { Review } from "../types/review";

export interface ReviewSheetMechanic {
  id: number;
  name?: string | null;
  shop_name?: string | null;
  specialization?: string | null;
  rating?: number | string | null;
  reviews_count?: number | null;
}

interface MechanicReviewsSheetProps {
  visible: boolean;
  mechanic: ReviewSheetMechanic | null;
  onClose: () => void;
}

const formatDate = (raw?: string): string => {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function MechanicReviewsSheet({
  visible,
  mechanic,
  onClose,
}: MechanicReviewsSheetProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(
    async (targetPage: number, append = false) => {
      if (!mechanic) return;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError("");

      try {
        const res = await reviewApi.listForMechanic(mechanic.id, targetPage);
        setReviews((prev) => (append ? [...prev, ...res.data] : res.data));
        setPage(res.current_page);
        setLastPage(res.last_page);
        setTotal(res.total);
      } catch {
        setError("Couldn't load rider reviews right now. Please try again.");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [mechanic],
  );

  useEffect(() => {
    if (visible && mechanic) {
      setReviews([]);
      setPage(1);
      setLastPage(1);
      setTotal(mechanic.reviews_count ?? 0);
      void fetchReviews(1, false);
    }
  }, [visible, mechanic, fetchReviews]);

  if (!mechanic) return null;

  const numericRating = Number(mechanic.rating ?? 0);
  const hasRating = Number.isFinite(numericRating) && numericRating > 0;
  const roundedStars = hasRating ? Math.round(numericRating) : 0;
  const displayCount = Math.max(total, reviews.length);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.sheet}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerInfo}>
              <Text style={styles.eyebrow}>RIDER REVIEWS</Text>
              <Text style={styles.title} numberOfLines={1}>
                {mechanic.shop_name || mechanic.name || "Verified Mechanic"}
              </Text>
              {mechanic.specialization ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {mechanic.specialization}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityLabel="Close reviews"
            >
              <Ionicons name="close" size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          {/* Average Rating Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryLeft}>
              <Text style={styles.scoreBig}>
                {hasRating ? numericRating.toFixed(1) : "New"}
              </Text>
              <View>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= roundedStars ? "star" : "star-outline"}
                      size={15}
                      color={
                        star <= roundedStars
                          ? COLORS.primary
                          : "rgba(255,255,255,0.3)"
                      }
                    />
                  ))}
                </View>
                <Text style={styles.countLabel}>
                  {displayCount === 1
                    ? "1 verified rider review"
                    : `${displayCount} verified rider reviews`}
                </Text>
              </View>
            </View>

            <View style={styles.verifiedChip}>
              <Ionicons
                name="shield-checkmark"
                size={12}
                color={COLORS.primary}
              />
              <Text style={styles.verifiedChipText}>VERIFIED</Text>
            </View>
          </View>

          {/* Body */}
          {loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={COLORS.accentPurple} />
              <Text style={styles.stateText}>Loading rider reviews...</Text>
            </View>
          ) : error ? (
            <View style={styles.centerState}>
              <Ionicons
                name="cloud-offline-outline"
                size={32}
                color={COLORS.danger}
              />
              <Text style={styles.stateText}>{error}</Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => void fetchReviews(1, false)}
              >
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={reviews}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.centerState}>
                  <Ionicons
                    name="star-outline"
                    size={34}
                    color={COLORS.textMuted}
                  />
                  <Text style={styles.stateTitle}>No reviews yet</Text>
                  <Text style={styles.stateText}>
                    Completed roadside jobs with this mechanic will show rider
                    feedback here.
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const score = Number(item.rating) || 0;
                return (
                  <View style={styles.reviewCard}>
                    <View style={styles.reviewTopRow}>
                      <Text style={styles.reviewerName} numberOfLines={1}>
                        {item.user?.name || "Verified Rider"}
                      </Text>
                      <Text style={styles.reviewDate}>
                        {formatDate(item.created_at)}
                      </Text>
                    </View>

                    <View style={styles.reviewStarsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name={star <= score ? "star" : "star-outline"}
                          size={14}
                          color={
                            star <= score ? COLORS.primary : COLORS.borderLight
                          }
                        />
                      ))}
                      <Text style={styles.reviewScoreText}>
                        {score.toFixed(1)}
                      </Text>
                    </View>

                    {item.headline ? (
                      <Text style={styles.reviewHeadline}>{item.headline}</Text>
                    ) : null}

                    {item.comment ? (
                      <Text style={styles.reviewComment}>{item.comment}</Text>
                    ) : null}
                  </View>
                );
              }}
              ListFooterComponent={
                page < lastPage ? (
                  <TouchableOpacity
                    style={styles.loadMoreBtn}
                    disabled={loadingMore}
                    onPress={() => void fetchReviews(page + 1, true)}
                  >
                    {loadingMore ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.accentPurple}
                      />
                    ) : (
                      <Text style={styles.loadMoreText}>Load more reviews</Text>
                    )}
                  </TouchableOpacity>
                ) : undefined
              }
            />
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
