import { Alert, Linking, Platform, type AlertButton } from "react-native";

interface NavigationTarget {
  latitude: number;
  longitude: number;
  label?: string | null;
}

async function openWithFallback(
  nativeUrl: string,
  fallbackUrl: string,
): Promise<void> {
  try {
    const supported = await Linking.canOpenURL(nativeUrl);
    if (supported) {
      await Linking.openURL(nativeUrl);
      return;
    }
  } catch {
    // Fall through to browser URL
  }

  await Linking.openURL(fallbackUrl);
}

/**
 * Opens a chooser for turn-by-turn driving navigation (Google Maps, Waze, Apple Maps on iOS).
 */
export function openTurnByTurnNavigation(target: NavigationTarget): void {
  const { latitude, longitude, label } = target;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    Alert.alert(
      "Location unavailable",
      "Valid GPS coordinates are not available yet.",
    );
    return;
  }

  const encodedLabel = encodeURIComponent(
    label?.trim() || "Rider Buddy Destination",
  );
  const googleWebUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
  const googleNativeUrl =
    Platform.OS === "ios"
      ? `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=driving`
      : `google.navigation:q=${latitude},${longitude}&mode=d`;

  const wazeNativeUrl = `waze://?ll=${latitude},${longitude}&navigate=yes`;
  const wazeWebUrl = `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;

  const appleMapsUrl = `maps://?daddr=${latitude},${longitude}&q=${encodedLabel}&dirflg=d`;

  const buttons: AlertButton[] = [
    {
      text: "Google Maps",
      onPress: () => {
        void openWithFallback(googleNativeUrl, googleWebUrl);
      },
    },
    {
      text: "Waze",
      onPress: () => {
        void openWithFallback(wazeNativeUrl, wazeWebUrl);
      },
    },
  ];

  if (Platform.OS === "ios") {
    buttons.push({
      text: "Apple Maps",
      onPress: () => {
        void openWithFallback(appleMapsUrl, googleWebUrl);
      },
    });
  }

  buttons.push({ text: "Cancel", style: "cancel" });

  Alert.alert(
    "Navigate to Location",
    label?.trim()
      ? `Choose your navigation app for ${label.trim()}.`
      : "Choose your preferred turn-by-turn navigation app.",
    buttons,
  );
}
