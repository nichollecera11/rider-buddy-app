import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { reviewApi } from "../api/review";
import { COLORS } from "../constants/theme";
import { reviewCardStyles as styles } from "../styles/consultationReviewCard.styles";
import type { Review } from "../types/review";

interface ConsultationReviewCardProps {
  consultationId: number;
  mechanicName?: string | null;
  review?: Review | null;
  isRider: boolean;
  isAssignedMechanic: boolean;
  onReviewSaved: (review: Review) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Needs Improvement",
  2: "Fair Service",
  3: "Good Service",
  4: "Great Mechanic",
  5: "Outstanding Rescue!",
};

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

export default function ConsultationReviewCard({
  consultationId,
  mechanicName,
  review,
  isRider,
  isAssignedMechanic,
  onReviewSaved,
}: ConsultationReviewCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState<number>(review?.rating ?? 5);
  const [headline, setHeadline] = useState<string>(review?.headline ?? "");
  const [comment, setComment] = useState<string>(review?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);

  // Assigned mechanic only sees feedback once the rider has submitted one
  if (isAssignedMechanic && !review) {
    return null;
  }

  // Neither participant
  if (!isRider && !isAssignedMechanic) {
    return null;
  }

  const startEditing = () => {
    setRating(review?.rating ?? 5);
    setHeadline(review?.headline ?? "");
    setComment(review?.comment ?? "");
    setIsEditing(true);
  };

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      Alert.alert("Select a Rating", "Tap 1 to 5 stars before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const saved = review
        ? await reviewApi.update(review.id, {
            rating,
            headline,
            comment,
          })
        : await reviewApi.create({
            consultation_id: consultationId,
            rating,
            headline,
            comment,
          });

      onReviewSaved(saved);
      setIsEditing(false);

      Alert.alert(
        review ? "Review Updated" : "Thank You!",
        review
          ? "Your updated feedback has been saved."
          : "Your review helps other riders find trusted mechanics.",
      );
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.rating?.[0] ||
        err?.response?.data?.errors?.consultation_id?.[0] ||
        "Unable to save your review right now. Please try again.";
      Alert.alert("Review Failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  // --- READ-ONLY SUMMARY (Rider's submitted review OR Mechanic's received feedback) ---
  if (review && !isEditing) {
    const score = Number(review.rating) || 0;

    return (
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.eyebrowMuted}>
            {isAssignedMechanic ? "RIDER FEEDBACK" : "YOUR REVIEW"}
          </Text>

          {isRider && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={startEditing}
              style={styles.editPill}
            >
              <Ionicons
                name="create-outline"
                size={12}
                color={COLORS.accentPurple}
              />
              <Text style={styles.editPillText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.summaryStarsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Ionicons
              key={star}
              name={star <= score ? "star" : "star-outline"}
              size={18}
              color={star <= score ? COLORS.primary : COLORS.borderLight}
            />
          ))}
          <Text style={styles.summaryScoreText}>{score.toFixed(1)} / 5.0</Text>
        </View>

        {review.headline ? (
          <Text style={styles.summaryHeadline}>{review.headline}</Text>
        ) : null}

        {review.comment ? (
          <Text style={styles.summaryComment}>{review.comment}</Text>
        ) : (
          <Text style={styles.summaryComment}>
            {RATING_LABELS[Math.round(score)] ?? "Rated this consultation."}
          </Text>
        )}

        {review.created_at ? (
          <Text style={styles.summaryDate}>
            Posted {formatDate(review.created_at)}
          </Text>
        ) : null}
      </View>
    );
  }

  // --- INTERACTIVE FORM (Rider rating or editing) ---
  return (
    <View style={styles.promptCard}>
      <Text style={styles.eyebrowGold}>
        {review ? "EDIT YOUR REVIEW" : "RATE YOUR MECHANIC"}
      </Text>
      <Text style={styles.titleLight}>
        {review
          ? `Update your feedback for ${mechanicName || "your mechanic"}`
          : `How did ${mechanicName || "your mechanic"} do?`}
      </Text>
      <Text style={styles.subtitleLight}>
        Your honest rating builds trust across the Rider Buddy community.
      </Text>

      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= rating;
          return (
            <TouchableOpacity
              key={star}
              activeOpacity={0.8}
              onPress={() => setRating(star)}
              style={[styles.starButton, active && styles.starButtonActive]}
              accessibilityLabel={`Rate ${star} out of 5 stars`}
            >
              <Ionicons
                name={active ? "star" : "star-outline"}
                size={26}
                color={active ? COLORS.primary : "rgba(255,255,255,0.4)"}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.ratingLabel}>
        {rating} / 5 • {RATING_LABELS[rating]}
      </Text>

      <Text style={styles.inputLabelLight}>Headline (Optional)</Text>
      <TextInput
        value={headline}
        onChangeText={setHeadline}
        placeholder="e.g., Fast arrival and honest repair"
        placeholderTextColor="rgba(255,255,255,0.4)"
        maxLength={255}
        style={styles.inputDark}
      />

      <Text style={styles.inputLabelLight}>Comments (Optional)</Text>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Share what went well or what could be improved..."
        placeholderTextColor="rgba(255,255,255,0.4)"
        multiline
        style={[styles.inputDark, styles.textareaDark]}
      />

      <TouchableOpacity
        activeOpacity={0.85}
        disabled={submitting}
        onPress={() => void handleSubmit()}
        style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
      >
        {submitting ? (
          <ActivityIndicator color={COLORS.darkBg} />
        ) : (
          <>
            <Ionicons name="star" size={17} color={COLORS.darkBg} />
            <Text style={styles.submitBtnText}>
              {review ? "Save Changes" : "Submit Review"}
            </Text>
          </>
        )}
      </TouchableOpacity>

      {isEditing && (
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={submitting}
          onPress={() => setIsEditing(false)}
          style={styles.cancelEditBtn}
        >
          <Text style={styles.cancelEditText}>Cancel</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
