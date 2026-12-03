import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../constants/theme";
import { styles } from "../styles/mechanicApply.styles";
import { KycSlotKey, LocalImageFile } from "../types/mechanic";

interface KycPhotoCardProps {
  slotKey: KycSlotKey;
  title: string;
  hint: string;
  required?: boolean;
  cameraOnly?: boolean;
  useFrontCamera?: boolean;
  existingUploaded?: boolean;
  errorMessage?: string;
  file: LocalImageFile | null;
  onBeforeLaunchCamera?: (slotKey: KycSlotKey) => Promise<void>;
  onChange: (file: LocalImageFile | null) => void;
}

const MIN_IMAGE_WIDTH = 400;
const MIN_IMAGE_HEIGHT = 300;

export const toLocalImageFile = (
  asset: ImagePicker.ImagePickerAsset,
  prefix: string,
): LocalImageFile => {
  const uri = asset.uri;
  const extMatch = uri.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
  const rawExt = (extMatch?.[1] || "jpg").toLowerCase();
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
    name: `${prefix}_${Date.now()}.${ext}`,
    type: mime,
    width: asset.width,
    height: asset.height,
  };
};

export const KycPhotoCard: React.FC<KycPhotoCardProps> = ({
  slotKey,
  title,
  hint,
  required = false,
  cameraOnly = true,
  useFrontCamera = false,
  existingUploaded = false,
  errorMessage,
  file,
  onBeforeLaunchCamera,
  onChange,
}) => {
  const validateAsset = (asset: ImagePicker.ImagePickerAsset): boolean => {
    if (
      (asset.width && asset.width < MIN_IMAGE_WIDTH) ||
      (asset.height && asset.height < MIN_IMAGE_HEIGHT)
    ) {
      Alert.alert(
        "Photo Resolution Too Low",
        "Please capture a clearer, closer photo so all text and details on your document are legible.",
      );
      return false;
    }
    return true;
  };

  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Camera Permission Needed",
        "Please enable camera access in settings to capture your live verification photo.",
      );
      return;
    }

    if (onBeforeLaunchCamera) {
      await onBeforeLaunchCamera(slotKey);
    }

    // allowsEditing: false prevents Android from spawning a second crop Activity
    // that triggers low-memory app restarts and crops off ID edges.
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.72,
      exif: false,
      cameraType: useFrontCamera
        ? ImagePicker.CameraType.front
        : ImagePicker.CameraType.back,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (validateAsset(asset)) {
        onChange(toLocalImageFile(asset, slotKey));
      }
    }
  };

  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photo Library Permission Needed",
        "Please allow gallery access to select your credential document.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.75,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (validateAsset(asset)) {
        onChange(toLocalImageFile(asset, slotKey));
      }
    }
  };

  const isCaptured = Boolean(file) || existingUploaded;

  return (
    <View
      style={[styles.photoCard, Boolean(errorMessage) && styles.photoCardError]}
    >
      <View style={styles.photoCardHeader}>
        <View style={styles.photoTitleRow}>
          <Ionicons
            name={isCaptured ? "checkmark-circle" : "shield-checkmark-outline"}
            size={20}
            color={isCaptured ? COLORS.success : COLORS.accentPurple}
          />
          <Text style={styles.photoTitle}>{title}</Text>
        </View>

        {isCaptured ? (
          <View style={styles.tagDone}>
            <Text style={styles.tagDoneText}>
              {file ? "Live Captured" : "On File"}
            </Text>
          </View>
        ) : required ? (
          <View style={styles.tagRequired}>
            <Text style={styles.tagRequiredText}>Required</Text>
          </View>
        ) : (
          <View style={styles.tagOptional}>
            <Text style={styles.tagOptionalText}>Optional</Text>
          </View>
        )}
      </View>

      <Text style={styles.photoHint}>{hint}</Text>

      {cameraOnly && (
        <View style={styles.liveCameraBadge}>
          <Ionicons
            name="videocam-outline"
            size={13}
            color={COLORS.accentPurple}
          />
          <Text style={styles.liveCameraBadgeText}>
            Live camera capture required (gallery disabled for security)
          </Text>
        </View>
      )}

      {file && (
        <View style={styles.previewWrapper}>
          <Image source={{ uri: file.uri }} style={styles.previewImage} />
        </View>
      )}

      {errorMessage ? (
        <Text style={styles.inlineErrorText}>{errorMessage}</Text>
      ) : null}

      <View style={styles.photoBtnRow}>
        <TouchableOpacity
          style={styles.captureBtnPrimary}
          onPress={openCamera}
          activeOpacity={0.85}
        >
          <Ionicons name="camera-outline" size={17} color={COLORS.primary} />
          <Text style={styles.captureBtnPrimaryText}>
            {file ? "Retake Live Photo" : "Open Camera"}
          </Text>
        </TouchableOpacity>

        {!cameraOnly && (
          <TouchableOpacity
            style={styles.captureBtnSecondary}
            onPress={openGallery}
            activeOpacity={0.85}
          >
            <Ionicons name="images-outline" size={17} color={COLORS.textDark} />
            <Text style={styles.captureBtnSecondaryText}>Gallery</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
