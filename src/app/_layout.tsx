import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { queryClient } from "../api/queryClient";
import { COLORS } from "../constants/theme";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { ChatProvider } from "../context/ChatContext";
import { NotificationProvider } from "../context/NotificationContext";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { token, isInitializing, activeMode, capabilities } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (isInitializing || !fontsLoaded) return;

    SplashScreen.hideAsync();

    const rootSegment = segments[0] as string;
    const inAuthGroup = rootSegment === "(auth)";
    const inRiderGroup = rootSegment === "(tabs)";
    const inMechanicGroup = rootSegment === "(mechanic)";
    const canUseMechanic = capabilities.can_use_mechanic_mode;

    if (!token && !inAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }

    if (token && inAuthGroup) {
      router.replace(
        activeMode === "mechanic" && canUseMechanic
          ? ("/(mechanic)" as any)
          : "/(tabs)",
      );
      return;
    }

    if (
      token &&
      inMechanicGroup &&
      (!canUseMechanic || activeMode !== "mechanic")
    ) {
      router.replace("/(tabs)");
      return;
    }

    if (token && inRiderGroup && activeMode === "mechanic" && canUseMechanic) {
      router.replace("/(mechanic)" as any);
    }
  }, [
    token,
    isInitializing,
    fontsLoaded,
    segments,
    activeMode,
    capabilities.can_use_mechanic_mode,
  ]);

  if (isInitializing || !fontsLoaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.darkBg },
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ChatProvider>
          <NotificationProvider>
            <RootLayoutNav />
          </NotificationProvider>
        </ChatProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
