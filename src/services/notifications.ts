import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import {
  registerDevicePushToken,
  unregisterDevicePushToken,
} from "../api/chat";

let currentlyViewedConversationId: number | null = null;
let cachedExpoPushToken: string | null = null;

const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function setActiveViewedConversation(conversationId: number | null) {
  currentlyViewedConversationId = conversationId;
}

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as
      | Record<string, unknown>
      | undefined;
    const incomingConvId = Number(data?.conversation_id ?? 0);

    // Suppress heads-up banner if the user is already inside this chat thread
    if (
      incomingConvId > 0 &&
      currentlyViewedConversationId !== null &&
      incomingConvId === currentlyViewedConversationId
    ) {
      return {
        shouldShowBanner: false,
        shouldShowList: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
      };
    }

    return {
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    };
  },
});

export async function configureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== "android" || isExpoGo) return;

  try {
    await Notifications.setNotificationChannelAsync("chat-messages", {
      name: "Chat Messages",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: "#FFD629",
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("sos-alerts", {
      name: "SOS Rescue Alerts",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 350, 150, 350],
      lightColor: "#F44336",
      sound: "default",
    });
  } catch (err) {
    console.warn(
      "[Push] Failed to configure Android notification channels:",
      err,
    );
  }
  await Notifications.setNotificationChannelAsync("system-alerts", {
    name: "Account & System Alerts",
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: "#FFD629",
    sound: "default",
  });
}

export async function registerForExpoPushNotifications(): Promise<
  string | null
> {
  if (isExpoGo) {
    return null;
  }
  await configureAndroidNotificationChannels();

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  if (!projectId) {
    // Expected during local dev before `eas init` links the project
    console.warn(
      "[Push] Skipping Expo push token registration until EAS projectId is configured.",
    );
    return null;
  }

  try {
    const tokenResult = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    const expoPushToken = tokenResult.data;

    if (!expoPushToken) return null;

    cachedExpoPushToken = expoPushToken;
    const platform =
      Platform.OS === "android"
        ? "android"
        : Platform.OS === "ios"
          ? "ios"
          : "unknown";

    await registerDevicePushToken({
      expo_push_token: expoPushToken,
      platform,
      device_name: Device.modelName ?? Device.deviceName ?? null,
    });

    return expoPushToken;
  } catch (err) {
    console.warn("[Push] Failed to register Expo push token:", err);
    return null;
  }
}

export async function cleanupDevicePushToken(): Promise<void> {
  if (!cachedExpoPushToken) return;
  const tokenToRemove = cachedExpoPushToken;
  cachedExpoPushToken = null;

  try {
    await unregisterDevicePushToken(tokenToRemove);
  } catch {
    // Best-effort cleanup on logout
  }
}
