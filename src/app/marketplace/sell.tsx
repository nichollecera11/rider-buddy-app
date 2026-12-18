import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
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
import { fetchMotorcycles } from "../../api/motorcycles";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { sellListingStyles as styles } from "../../styles/sellListing.styles";
import type {
  MarketplaceBrand,
  MarketplaceCategory,
  PartImage,
} from "../../types/marketplace";
import type { Motorcycle } from "../../types/motorcycle";

interface LocalPhoto {
  uri: string;
  name: string;
  type: string;
}

type ListingType = "part" | "motorcycle";
type TransmissionType = "automatic" | "manual" | "semi_automatic";
type PapersStatusType =
  | "complete_or_cr"
  | "open_deed"
  | "registered"
  | "for_renewal"
  | "no_papers";

const MAX_PHOTOS = 5;

const TRANSMISSION_OPTIONS: { key: TransmissionType; label: string }[] = [
  { key: "automatic", label: "Automatic / CVT" },
  { key: "manual", label: "Manual" },
  { key: "semi_automatic", label: "Semi-Auto" },
];

const PAPERS_OPTIONS: { key: PapersStatusType; label: string }[] = [
  { key: "complete_or_cr", label: "Complete OR/CR" },
  { key: "open_deed", label: "Open Deed of Sale" },
  { key: "registered", label: "Updated Registration" },
  { key: "for_renewal", label: "For Renewal" },
  { key: "no_papers", label: "No Papers / Track Only" },
];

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
  const [garageBikes, setGarageBikes] = useState<Motorcycle[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Listing mode
  const [listingType, setListingType] = useState<ListingType>("part");
  const [selectedGarageBikeId, setSelectedGarageBikeId] = useState<
    number | null
  >(null);

  // Photos
  const [existingImages, setExistingImages] = useState<PartImage[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [newPhotos, setNewPhotos] = useState<LocalPhoto[]>([]);

  // Common Form fields
  const [partName, setPartName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [brandId, setBrandId] = useState<number | null>(null);
  const [brandModalVisible, setBrandModalVisible] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");

  const selectedBrand = useMemo(
    () => brands.find((b) => b.id === brandId) ?? null,
    [brands, brandId],
  );

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, brandSearch]);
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

  // Motorcycle-specific fields
  const [yearModel, setYearModel] = useState("");
  const [odometerKm, setOdometerKm] = useState("");
  const [engineCc, setEngineCc] = useState("");
  const [transmission, setTransmission] =
    useState<TransmissionType>("automatic");
  const [papersStatus, setPapersStatus] =
    useState<PapersStatusType>("complete_or_cr");

  const totalPhotosCount = existingImages.length + newPhotos.length;
  const remainingPhotoSlots = Math.max(0, MAX_PHOTOS - totalPhotosCount);

  const loadInitialData = useCallback(async () => {
    try {
      setLoadingInit(true);
      const [catsRes, brandsRes, bikesRes, partRes] = await Promise.allSettled([
        fetchCategories(),
        fetchBrands(),
        fetchMotorcycles(),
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

      if (bikesRes.status === "fulfilled") {
        setGarageBikes(bikesRes.value);
      }

      if (partRes.status === "fulfilled" && partRes.value) {
        const p = partRes.value;
        const specs = p.motorcycle_specs;

        setListingType(p.listing_type === "motorcycle" ? "motorcycle" : "part");
        setSelectedGarageBikeId(specs?.user_motorcycle_id ?? null);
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

        if (specs?.year_model) setYearModel(String(specs.year_model));
        if (specs?.odometer_km != null)
          setOdometerKm(String(specs.odometer_km));
        if (specs?.engine_cc) setEngineCc(String(specs.engine_cc));
        if (specs?.transmission) setTransmission(specs.transmission);
        if (specs?.papers_status) setPapersStatus(specs.papers_status);
      }
    } finally {
      setLoadingInit(false);
    }
  }, [editId, user?.address]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const handleSelectGarageBike = (bike: Motorcycle) => {
    if (selectedGarageBikeId === bike.id) {
      setSelectedGarageBikeId(null);
      return;
    }

    setSelectedGarageBikeId(bike.id);

    const brandLabel = bike.brand?.name ? `${bike.brand.name} ` : "";
    const yearSuffix = bike.year_model ? ` (${bike.year_model})` : "";
    setPartName(`${brandLabel}${bike.model}${yearSuffix}`.trim());

    if (bike.brand_id) {
      setBrandId(bike.brand_id);
    } else if (bike.brand?.name) {
      const matched = brands.find(
        (b) => b.name.toLowerCase() === bike.brand?.name.toLowerCase(),
      );
      if (matched) setBrandId(matched.id);
    }

    if (bike.year_model) setYearModel(String(bike.year_model));
    if (bike.engine_capacity) setEngineCc(String(bike.engine_capacity));
    if (bike.current_odometer != null) {
      setOdometerKm(String(bike.current_odometer));
    }
    setCondition("used");
  };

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
    const fallbackCategoryId =
      categoryId ??
      categories.find((c) => c.name.toLowerCase().includes("motor"))?.id ??
      categories[0]?.id ??
      null;

    if (!cleanName) {
      Alert.alert(
        "Missing Title",
        listingType === "motorcycle"
          ? "Please enter the motorcycle brand & model."
          : "Please enter an item name.",
      );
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
    if (!fallbackCategoryId || !brandId) {
      Alert.alert("Missing Selection", "Please select a brand and category.");
      return;
    }

    if (listingType === "motorcycle") {
      const yr = Number.parseInt(yearModel.trim(), 10);
      if (!yearModel.trim() || !Number.isFinite(yr) || yr < 1980 || yr > 2030) {
        Alert.alert(
          "Year Model Required",
          "Please enter a valid motorcycle year model (e.g., 2022).",
        );
        return;
      }
      const cc = Number.parseInt(engineCc.trim(), 10);
      if (!engineCc.trim() || !Number.isFinite(cc) || cc <= 0) {
        Alert.alert(
          "Engine CC Required",
          "Please enter the engine displacement in cc (e.g., 125 or 155).",
        );
        return;
      }
    }

    if (isOpenForSwap && !swapPreferences.trim()) {
      Alert.alert(
        "Swap Preferences Needed",
        "Describe what parts, gear, or unit you're open to swapping for.",
      );
      return;
    }

    const formData = new FormData();
    formData.append("listing_type", listingType);
    formData.append("part_name", cleanName);
    formData.append("price", String(numericPrice));
    formData.append("category_id", String(fallbackCategoryId));
    formData.append("brand_id", String(brandId));
    formData.append("condition", condition);
    formData.append(
      "type",
      listingType === "motorcycle" ? "original" : partType,
    );
    formData.append(
      "stock_quantity",
      listingType === "motorcycle"
        ? "1"
        : String(Math.max(1, Number.parseInt(stockQuantity, 10) || 1)),
    );
    formData.append("is_negotiable", isNegotiable ? "1" : "0");
    formData.append(
      "is_universal",
      listingType === "motorcycle" ? "0" : isUniversal ? "1" : "0",
    );
    formData.append("is_open_for_swap", isOpenForSwap ? "1" : "0");

    if (listingType === "motorcycle") {
      formData.append("year_model", yearModel.trim());
      formData.append("engine_cc", engineCc.trim());
      formData.append("transmission", transmission);
      formData.append("papers_status", papersStatus);

      if (odometerKm.trim()) {
        formData.append(
          "odometer_km",
          String(
            Math.max(0, Number.parseInt(odometerKm.replace(/,/g, ""), 10) || 0),
          ),
        );
      }
      if (selectedGarageBikeId) {
        formData.append("user_motorcycle_id", String(selectedGarageBikeId));
      }
    } else if (oemCompatibility.trim()) {
      formData.append("oem_compatibility", oemCompatibility.trim());
    }

    if (isOpenForSwap && swapPreferences.trim()) {
      formData.append("swap_preferences", swapPreferences.trim());
    }
    if (location.trim()) {
      formData.append("location", location.trim());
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
                  : "Post up to 5 active items or 2nd-hand bikes for free."}
              </Text>
            </View>
          </View>

          {/* Listing Type Selector */}
          {!isEditing && (
            <View style={styles.typeSwitchRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.typeSwitchCard,
                  listingType === "part" && styles.typeSwitchCardActive,
                ]}
                onPress={() => {
                  setListingType("part");
                  setSelectedGarageBikeId(null);
                }}
              >
                <Ionicons
                  name="construct-outline"
                  size={18}
                  color={
                    listingType === "part" ? COLORS.primary : COLORS.textDark
                  }
                />
                <Text
                  style={[
                    styles.typeSwitchText,
                    listingType === "part" && styles.typeSwitchTextActive,
                  ]}
                >
                  Parts & Gear
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.typeSwitchCard,
                  listingType === "motorcycle" && styles.typeSwitchCardActive,
                ]}
                onPress={() => {
                  setListingType("motorcycle");
                  setCondition("used");
                }}
              >
                <Ionicons
                  name="bicycle"
                  size={18}
                  color={
                    listingType === "motorcycle"
                      ? COLORS.primary
                      : COLORS.textDark
                  }
                />
                <Text
                  style={[
                    styles.typeSwitchText,
                    listingType === "motorcycle" && styles.typeSwitchTextActive,
                  ]}
                >
                  Motorcycle
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Photos Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Photos ({totalPhotosCount}/{MAX_PHOTOS})
            </Text>
            <Text style={styles.cardHint}>
              {listingType === "motorcycle"
                ? "Add clear shots of front, side, odometer, and OR/CR (hide sensitive info)."
                : "Clear photos sell faster. First photo becomes the cover thumbnail."}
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
            <Text style={styles.cardTitle}>
              {listingType === "motorcycle"
                ? "Motorcycle Details"
                : "Item Details"}
            </Text>

            {/* Optional Garage Auto-Fill for Motorcycles */}
            {listingType === "motorcycle" && garageBikes.length > 0 && (
              <View style={styles.garageBox}>
                <View style={styles.garageHeaderRow}>
                  <Ionicons
                    name="shield-checkmark"
                    size={16}
                    color={COLORS.accentPurple}
                  />
                  <Text style={styles.garageTitle}>
                    Fill from My Garage (Verified Badge)
                  </Text>
                </View>
                <Text style={styles.garageHint}>
                  Tap your registered bike to auto-fill specs and display a
                  Verified OR/CR badge.
                </Text>
                <View style={styles.chipRow}>
                  {garageBikes.map((bike) => {
                    const active = selectedGarageBikeId === bike.id;
                    return (
                      <TouchableOpacity
                        key={bike.id}
                        style={[styles.chip, active && styles.garageChipActive]}
                        onPress={() => handleSelectGarageBike(bike)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.garageChipTextActive,
                          ]}
                        >
                          {bike.brand?.name} {bike.model} ({bike.plate_number})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            <Text style={[styles.fieldLabel, styles.fieldLabelFirst]}>
              {listingType === "motorcycle"
                ? "Motorcycle Brand & Model *"
                : "Item Name *"}
            </Text>
            <TextInput
              value={partName}
              onChangeText={setPartName}
              placeholder={
                listingType === "motorcycle"
                  ? "e.g., Honda Click 125i v3 (2023)"
                  : "e.g., Click 125i Stock Pipe, LS2 Full-Face Helmet"
              }
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <View style={styles.twoColRow}>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Price ({"\u20B1"}) *</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  placeholder={listingType === "motorcycle" ? "58000" : "1500"}
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>

              {listingType === "part" &&
                capabilities.is_official_partner_shop && (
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

              {listingType === "motorcycle" && (
                <View style={styles.halfCol}>
                  <Text style={styles.fieldLabel}>Year Model *</Text>
                  <TextInput
                    value={yearModel}
                    onChangeText={setYearModel}
                    placeholder="2023"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                    maxLength={4}
                    style={styles.input}
                  />
                </View>
              )}
            </View>

            {listingType === "motorcycle" && (
              <>
                <View style={styles.twoColRow}>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Engine CC *</Text>
                    <TextInput
                      value={engineCc}
                      onChangeText={setEngineCc}
                      placeholder="125"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="number-pad"
                      style={styles.input}
                    />
                  </View>

                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Odometer (km)</Text>
                    <TextInput
                      value={odometerKm}
                      onChangeText={setOdometerKm}
                      placeholder="14500"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="number-pad"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Transmission *</Text>
                <View style={styles.chipRow}>
                  {TRANSMISSION_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        styles.chip,
                        transmission === opt.key && styles.chipActive,
                      ]}
                      onPress={() => setTransmission(opt.key)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          transmission === opt.key && styles.chipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.fieldLabel}>Papers / OR-CR Status *</Text>
                <View style={styles.chipRow}>
                  {PAPERS_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        styles.chip,
                        papersStatus === opt.key && styles.chipActive,
                      ]}
                      onPress={() => setPapersStatus(opt.key)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          papersStatus === opt.key && styles.chipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.fieldLabel}>Condition *</Text>
            <View style={styles.chipRow}>
              {(
                [
                  {
                    key: "used",
                    label:
                      listingType === "motorcycle"
                        ? "2nd-Hand / Pre-owned"
                        : "Pre-loved / Used",
                  },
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

            {listingType === "part" && (
              <>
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
              </>
            )}

            <Text style={styles.fieldLabel}>Brand *</Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.brandDropdownTrigger}
              onPress={() => {
                setBrandSearch("");
                setBrandModalVisible(true);
              }}
            >
              <Text
                style={[
                  styles.brandDropdownText,
                  !selectedBrand && styles.brandDropdownPlaceholder,
                ]}
                numberOfLines={1}
              >
                {selectedBrand ? selectedBrand.name : "Select brand"}
              </Text>
              <Ionicons
                name="chevron-down"
                size={18}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          {/* Meetup, Location & Swap Options Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {listingType === "motorcycle"
                ? "Meetup, History & Pricing"
                : "Meetup, Fitment & Pricing"}
            </Text>

            <Text style={[styles.fieldLabel, styles.fieldLabelFirst]}>
              Meetup / Viewing Location
            </Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g., Carmen / Divisoria, Cagayan de Oro"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            {listingType === "part" && (
              <>
                <Text style={styles.fieldLabel}>Compatible Models</Text>
                <TextInput
                  value={oemCompatibility}
                  onChangeText={setOemCompatibility}
                  placeholder="e.g., Honda Click 125i v2/v3, Beat FI"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                />
              </>
            )}

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder={
                listingType === "motorcycle"
                  ? "All stock or upgraded parts, tire condition, maintenance history, RFS..."
                  : "Honest condition notes, usage months, reason for selling..."
              }
              placeholderTextColor={COLORS.textMuted}
              multiline
              style={[styles.input, styles.textArea]}
            />

            {listingType === "part" && (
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
            )}

            <View
              style={[
                styles.switchRow,
                listingType === "motorcycle" && styles.switchRowFirst,
              ]}
            >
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
                  Let other CDO riders offer trades or add-cash deals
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
                  placeholder={
                    listingType === "motorcycle"
                      ? "e.g., Swap to NMAX v2 add cash on my side"
                      : "e.g., Swap to half-face helmet or add cash to top box"
                  }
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
                {isEditing
                  ? "Save Changes"
                  : listingType === "motorcycle"
                    ? "Publish Motorcycle"
                    : "Publish Listing"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
      {/* Searchable Brand Dropdown Modal */}
      <Modal
        visible={brandModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setBrandModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.brandModalBackdrop}
        >
          <TouchableOpacity
            style={styles.brandModalBackdropTap}
            activeOpacity={1}
            onPress={() => setBrandModalVisible(false)}
          />

          <View style={styles.brandModalSheet}>
            <View style={styles.brandSheetHandle} />

            <View style={styles.brandModalHeader}>
              <Text style={styles.brandModalTitle}>Select Brand</Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setBrandModalVisible(false)}
              >
                <Ionicons name="close" size={22} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>

            <View style={styles.brandSearchBar}>
              <Ionicons
                name="search-outline"
                size={17}
                color={COLORS.textMuted}
              />
              <TextInput
                value={brandSearch}
                onChangeText={setBrandSearch}
                placeholder="Search brand (e.g., Honda, Yamaha, Motul)..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.brandSearchInput}
                autoCorrect={false}
              />
              {brandSearch.length > 0 && (
                <TouchableOpacity onPress={() => setBrandSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={17}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              data={filteredBrands}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.brandListContent}
              ListEmptyComponent={
                <Text style={styles.brandEmptyText}>
                  No brands matched &quot;{brandSearch}&quot;
                </Text>
              }
              renderItem={({ item }) => {
                const isSelected = item.id === brandId;
                return (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                      styles.brandOptionRow,
                      isSelected && styles.brandOptionRowActive,
                    ]}
                    onPress={() => {
                      setBrandId(item.id);
                      setBrandModalVisible(false);
                      setBrandSearch("");
                    }}
                  >
                    <Text
                      style={[
                        styles.brandOptionText,
                        isSelected && styles.brandOptionTextActive,
                      ]}
                    >
                      {item.name}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={19}
                        color={COLORS.accentPurple}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
