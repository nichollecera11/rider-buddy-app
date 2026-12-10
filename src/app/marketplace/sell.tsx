import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    createPartListing,
    fetchBrands,
    fetchCategories,
    fetchPartById,
    updatePartListing,
} from "../../api/marketplace";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { sellListingStyles as styles } from "../../styles/sellListing.styles";
import type {
    MarketplaceBrand,
    MarketplaceCategory,
    PartImage,
} from "../../types/marketplace";

interface LocalPhoto {
  uri: string;
  name: string;
  type: string;
}

const MAX_PHOTOS = 5;

function toLocalPhoto(
  asset: ImagePicker.ImagePickerAsset,
  idx: number,
): LocalPhoto {
  const uri = asset.uri;
  const match = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const rawExt = (match?.[1] || "jpg").toLowerCase();
  const ext = ["jpg", "jpeg", "png", "webp"].includes(rawExt) ? rawExt : "jpg";
  const mime =
    asset.mimeType ||
    (ext === "png"
      ? "image/png"
      : ext === "webp"
        ? "image/webp"
        : "image/jpeg");

  return {
    uri,
    name: `listing_${Date.now()}_${idx}.${ext}`,
    type: mime,
  };
}

export default function SellListingScreen() {
  const { user, capabilities, refreshMe } = useAuth();
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const isEditing = Boolean(editId);

  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [brands, setBrands] = useState<MarketplaceBrand[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Photos
  const [existingImages, setExistingImages] = useState<PartImage[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [newPhotos, setNewPhotos] = useState<LocalPhoto[]>([]);

  // Form fields
  const [partName, setPartName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [brandId, setBrandId] = useState<number | null>(null);
  const [condition, setCondition] = useState<"used" | "new">("used");
  const [partType, setPartType] = useState<
    "original" | "replacement" | "aftermarket"
  >("original");
  const [stockQuantity, setStockQuantity] = useState("1");
  const [location, setLocation] = useState(
    user?.address || "Cagayan de Oro City",
  );
  const [oemCompatibility, setOemCompatibility] = useState("");
  const [description, setDescription] = useState("");
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [isUniversal, setIsUniversal] = useState(false);
  const [isOpenForSwap, setIsOpenForSwap] = useState(false);
  const [swapPreferences, setSwapPreferences] = useState("");

  const totalPhotosCount = existingImages.length + newPhotos.length;
  const remainingPhotoSlots = Math.max(0, MAX_PHOTOS - totalPhotosCount);

  const loadInitialData = useCallback(async () => {
    try {
      setLoadingInit(true);
      const [catsRes, brandsRes, partRes] = await Promise.allSettled([
        fetchCategories(),
        fetchBrands(),
        editId ? fetchPartById(editId) : Promise.resolve(null),
      ]);

      if (catsRes.status === "fulfilled") {
        setCategories(catsRes.value);
        if (!editId && catsRes.value.length > 0) {
          setCategoryId(catsRes.value[0].id);
        }
      }

      if (brandsRes.status === "fulfilled") {
        setBrands(brandsRes.value);
        if (!editId && brandsRes.value.length > 0) {
          setBrandId(brandsRes.value[0].id);
        }
      }

      if (partRes.status === "fulfilled" && partRes.value) {
        const p = partRes.value;
        setPartName(p.part_name || "");
        setPrice(String(p.price?.raw ?? ""));
        setCategoryId(p.category_id);
        setBrandId(p.brand_id);
        setCondition(
          (p.condition_raw || p.condition?.toLowerCase()) === "new"
            ? "new"
            : "used",
        );
        setPartType(
          p.type === "original" ||
            p.type === "replacement" ||
            p.type === "aftermarket"
            ? p.type
            : "aftermarket",
        );
        setStockQuantity(String(Math.max(1, p.stock || 1)));
        setLocation(p.location || user?.address || "Cagayan de Oro City");
        setOemCompatibility(p.oem_compatibility || "");
        setDescription(p.description || "");
        setIsNegotiable(Boolean(p.is_negotiable));
        setIsUniversal(Boolean(p.is_universal));
        setIsOpenForSwap(Boolean(p.is_open_for_swap));
        setSwapPreferences(p.swap_preferences || "");
        setExistingImages(p.images || []);
      }
    } finally {
      setLoadingInit(false);
    }
  }, [editId, user?.address]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const handlePickFromGallery = async () => {
    if (remainingPhotoSlots <= 0) {
      Alert.alert("Photo Limit Reached", "You can upload up to 5 photos.");
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo Library Permission Needed",
        "Please enable gallery access to attach listing photos.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remainingPhotoSlots,
      quality: 0.78,
    });

    if (!result.canceled && result.assets?.length) {
      const picked = result.assets
        .slice(0, remainingPhotoSlots)
        .map((asset, idx) => toLocalPhoto(asset, idx));
      setNewPhotos((prev) => [...prev, ...picked]);
    }
  };

  const handleTakePhoto = async () => {
    if (remainingPhotoSlots <= 0) {
      Alert.alert("Photo Limit Reached", "You can upload up to 5 photos.");
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Camera Permission Needed",
        "Please enable camera access to snap a listing photo.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.78,
    });

    if (!result.canceled && result.assets?.[0]) {
      setNewPhotos((prev) => [...prev, toLocalPhoto(result.assets[0], 0)]);
    }
  };

  const handleRemoveExistingImage = (imgId: number) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== imgId));
    setRemovedImageIds((prev) => [...prev, imgId]);
  };

  const handleRemoveNewPhoto = (index: number) => {
    setNewPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    const cleanName = partName.trim();
    const numericPrice = Number(price.replace(/,/g, "").trim());

    if (!cleanName) {
      Alert.alert("Missing Title", "Please enter an item name.");
      return;
    }
    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0 ||
      price.trim() === ""
    ) {
      Alert.alert("Invalid Price", "Please enter a valid price in PHP.");
      return;
    }
    if (!categoryId || !brandId) {
      Alert.alert("Missing Selection", "Please select a category and brand.");
      return;
    }
    if (isOpenForSwap && !swapPreferences.trim()) {
      Alert.alert(
        "Swap Preferences Needed",
        "Describe what parts or gear you're open to swapping for.",
      );
      return;
    }

    const formData = new FormData();
    formData.append("part_name", cleanName);
    formData.append("price", String(numericPrice));
    formData.append("category_id", String(categoryId));
    formData.append("brand_id", String(brandId));
    formData.append("condition", condition);
    formData.append("type", partType);
    formData.append(
      "stock_quantity",
      String(Math.max(1, Number.parseInt(stockQuantity, 10) || 1)),
    );
    formData.append("is_negotiable", isNegotiable ? "1" : "0");
    formData.append("is_universal", isUniversal ? "1" : "0");
    formData.append("is_open_for_swap", isOpenForSwap ? "1" : "0");

    if (isOpenForSwap && swapPreferences.trim()) {
      formData.append("swap_preferences", swapPreferences.trim());
    }
    if (location.trim()) {
      formData.append("location", location.trim());
    }
    if (oemCompatibility.trim()) {
      formData.append("oem_compatibility", oemCompatibility.trim());
    }
    if (description.trim()) {
      formData.append("description", description.trim());
    }

    if (isEditing) {
      removedImageIds.forEach((id) => {
        formData.append("remove_image_ids[]", String(id));
      });
      newPhotos.forEach((photo) => {
        formData.append("new_images[]", {
          uri: photo.uri,
          name: photo.name,
          type: photo.type,
        } as any);
      });
    } else {
      newPhotos.forEach((photo) => {
        formData.append("images[]", {
          uri: photo.uri,
          name: photo.name,
          type: photo.type,
        } as any);
      });
    }

    try {
      setSubmitting(true);
      const saved =
        isEditing && editId
          ? await updatePartListing(editId, formData)
          : await createPartListing(formData);

      await refreshMe();

      Alert.alert(
        isEditing ? "Listing Updated" : "Listing Posted!",
        isEditing
          ? `"${saved.part_name}" has been updated.`
          : `"${saved.part_name}" is now live on Rider Buy & Sell.`,
        [
          {
            text: "View My Listings",
            onPress: () => router.replace("/marketplace/my-listings" as any),
          },
        ],
      );
    } catch (err: any) {
      const errorCode = err?.response?.data?.error_code;
      const serverMsg =
        err?.response?.data?.message ||
        "Could not save your listing right now. Please check all fields.";

      if (errorCode === "RIDER_VERIFICATION_REQUIRED") {
        Alert.alert("Rider ID Verification Required", serverMsg, [
          { text: "Later", style: "cancel" },
          {
            text: "Verify Now",
            onPress: () => router.push("/profile/edit" as any),
          },
        ]);
        return;
      }

      Alert.alert("Unable to Save Listing", serverMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInit) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditing ? "Edit Listing" : "Sell an Item"}
          </Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.accentPurple} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? "Edit Listing" : "Post on Rider Buy & Sell"}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Seller Tier Banner */}
          <View style={styles.quotaBanner}>
            <Ionicons
              name={
                capabilities.is_official_partner_shop
                  ? "shield-checkmark"
                  : "pricetag"
              }
              size={22}
              color={COLORS.primary}
            />
            <View style={styles.quotaTextWrap}>
              <Text style={styles.quotaTitle}>
                {capabilities.is_official_partner_shop
                  ? "Official Partner Store Mode"
                  : "Rider Buy & Sell (0% Fee)"}
              </Text>
              <Text style={styles.quotaSub}>
                {capabilities.is_official_partner_shop
                  ? "Unlimited listings with in-app pickup & install checkout."
                  : "Post up to 5 active items for free. Buyers contact you directly."}
              </Text>
            </View>
          </View>

          {/* Photos Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Photos ({totalPhotosCount}/{MAX_PHOTOS})
            </Text>
            <Text style={styles.cardHint}>
              Clear photos sell faster. First photo becomes the cover thumbnail.
            </Text>

            {totalPhotosCount > 0 && (
              <View style={styles.photoStrip}>
                {existingImages.map((img, idx) => (
                  <View key={`ex-${img.id}`} style={styles.photoThumbWrap}>
                    <Image
                      source={{ uri: img.url }}
                      style={styles.photoThumb}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removePhotoBtn}
                      onPress={() => handleRemoveExistingImage(img.id)}
                    >
                      <Ionicons
                        name="close"
                        size={13}
                        color={COLORS.textLight}
                      />
                    </TouchableOpacity>
                    {idx === 0 && (
                      <View style={styles.primaryTag}>
                        <Text style={styles.primaryTagText}>Cover</Text>
                      </View>
                    )}
                  </View>
                ))}

                {newPhotos.map((photo, idx) => (
                  <View key={`new-${idx}`} style={styles.photoThumbWrap}>
                    <Image
                      source={{ uri: photo.uri }}
                      style={styles.photoThumb}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removePhotoBtn}
                      onPress={() => handleRemoveNewPhoto(idx)}
                    >
                      <Ionicons
                        name="close"
                        size={13}
                        color={COLORS.textLight}
                      />
                    </TouchableOpacity>
                    {existingImages.length === 0 && idx === 0 && (
                      <View style={styles.primaryTag}>
                        <Text style={styles.primaryTagText}>Cover</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            <View style={styles.photoActionRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.photoBtn}
                onPress={handleTakePhoto}
              >
                <Ionicons
                  name="camera-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.photoBtnText}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.photoBtn}
                onPress={handlePickFromGallery}
              >
                <Ionicons
                  name="images-outline"
                  size={17}
                  color={COLORS.accentPurple}
                />
                <Text style={styles.photoBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Core Details Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Item Details</Text>

            <Text style={[styles.fieldLabel, styles.fieldLabelFirst]}>
              Item Name *
            </Text>
            <TextInput
              value={partName}
              onChangeText={setPartName}
              placeholder="e.g., Click 125i Stock Pipe, LS2 Full-Face Helmet"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <View style={styles.twoColRow}>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Price ({"\u20B1"}) *</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  placeholder="1500"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              {capabilities.is_official_partner_shop && (
                <View style={styles.halfCol}>
                  <Text style={styles.fieldLabel}>Stock Qty *</Text>
                  <TextInput
                    value={stockQuantity}
                    onChangeText={setStockQuantity}
                    placeholder="1"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>
              )}
            </View>

            <Text style={styles.fieldLabel}>Condition *</Text>
            <View style={styles.chipRow}>
              {(
                [
                  { key: "used", label: "Pre-loved / Used" },
                  { key: "new", label: "Brand New" },
                ] as const
              ).map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.chip,
                    condition === opt.key && styles.chipActive,
                  ]}
                  onPress={() => setCondition(opt.key)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      condition === opt.key && styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Part Type *</Text>
            <View style={styles.chipRow}>
              {(
                [
                  { key: "original", label: "Original / Stock" },
                  { key: "replacement", label: "Replacement" },
                  { key: "aftermarket", label: "Aftermarket" },
                ] as const
              ).map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.chip,
                    partType === opt.key && styles.chipActive,
                  ]}
                  onPress={() => setPartType(opt.key)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      partType === opt.key && styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Category *</Text>
            <View style={styles.chipRow}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.chip,
                    categoryId === cat.id && styles.chipActive,
                  ]}
                  onPress={() => setCategoryId(cat.id)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      categoryId === cat.id && styles.chipTextActive,
                    ]}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Brand *</Text>
            <View style={styles.chipRow}>
              {brands.map((brand) => (
                <TouchableOpacity
                  key={brand.id}
                  style={[
                    styles.chip,
                    brandId === brand.id && styles.chipActive,
                  ]}
                  onPress={() => setBrandId(brand.id)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      brandId === brand.id && styles.chipTextActive,
                    ]}
                  >
                    {brand.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Fitment, Location & Swap Options Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Meetup, Fitment & Pricing</Text>

            <Text style={[styles.fieldLabel, styles.fieldLabelFirst]}>
              Meetup Location
            </Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g., Carmen / Divisoria, Cagayan de Oro"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Compatible Models</Text>
            <TextInput
              value={oemCompatibility}
              onChangeText={setOemCompatibility}
              placeholder="e.g., Honda Click 125i v2/v3, Beat FI"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Honest condition notes, usage months, reason for selling..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              style={[styles.input, styles.textArea]}
            />

            <View style={[styles.switchRow, styles.switchRowFirst]}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.switchTitle}>Universal Fit</Text>
                <Text style={styles.switchSub}>
                  Fits most motorcycles (e.g., helmet, phone mount, oil)
                </Text>
              </View>
              <Switch
                value={isUniversal}
                onValueChange={setIsUniversal}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.switchTitle}>Negotiable Price</Text>
                <Text style={styles.switchSub}>
                  Show a "Nego" badge on your listing
                </Text>
              </View>
              <Switch
                value={isNegotiable}
                onValueChange={setIsNegotiable}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchTextWrap}>
                <Text style={styles.switchTitle}>Open for Swap</Text>
                <Text style={styles.switchSub}>
                  Let other CDO riders offer part/gear trades
                </Text>
              </View>
              <Switch
                value={isOpenForSwap}
                onValueChange={setIsOpenForSwap}
                trackColor={{
                  false: COLORS.borderLight,
                  true: COLORS.accentPurple,
                }}
                thumbColor={COLORS.cardWhite}
              />
            </View>

            {isOpenForSwap && (
              <>
                <Text style={styles.fieldLabel}>Swap Preferences *</Text>
                <TextInput
                  value={swapPreferences}
                  onChangeText={setSwapPreferences}
                  placeholder="e.g., Swap to half-face helmet or add cash to top box"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Sticky Submit Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={submitting}
          style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle"
                size={19}
                color={COLORS.primary}
              />
              <Text style={styles.submitBtnText}>
                {isEditing ? "Save Changes" : "Publish Listing"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
