import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import client, {
  setMechanicAccessRevokedHandler,
  setSessionEndedHandler,
} from "../api/client";
import { queryClient } from "../api/queryClient";
import {
  AuthUser,
  MechanicProfileSummary,
  UserCapabilities,
  WorkspaceMode,
} from "../types/auth";
import storage from "../utils/storage";

const DEFAULT_CAPABILITIES: UserCapabilities = {
  is_admin: false,
  has_mechanic_profile: false,
  can_use_mechanic_mode: false,
  mechanic_verification_status: "none",
  has_seller_profile: false,
  is_verified_seller: false,
};

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  capabilities: UserCapabilities;
  mechanicProfile: MechanicProfileSummary | null;
  activeMode: WorkspaceMode;
  loading: boolean;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    password_confirmation: string,
  ) => Promise<void>;
  refreshMe: () => Promise<AuthUser | null>;
  switchMode: (mode: WorkspaceMode) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [capabilities, setCapabilities] =
    useState<UserCapabilities>(DEFAULT_CAPABILITIES);
  const [mechanicProfile, setMechanicProfile] =
    useState<MechanicProfileSummary | null>(null);
  const [activeMode, setActiveMode] = useState<WorkspaceMode>("rider");
  const [loading, setLoading] = useState<boolean>(true);

  const applyMePayload = useCallback(async (meData: AuthUser) => {
    const nextCapabilities = meData.capabilities ?? DEFAULT_CAPABILITIES;
    const nextMechanicProfile = meData.mechanic_profile ?? null;

    setUser(meData);
    setCapabilities(nextCapabilities);
    setMechanicProfile(nextMechanicProfile);
    await storage.setUser(meData);

    // If the user is no longer eligible for Mechanic Mode, snap back to Rider Mode
    if (!nextCapabilities.can_use_mechanic_mode) {
      setActiveMode("rider");
      await storage.setMode("rider");
    }
  }, []);

  const refreshMe = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await client.get("/me");
      const meData: AuthUser = response.data.data;
      await applyMePayload(meData);
      return meData;
    } catch (e) {
      console.error("Failed to refresh /api/me:", e);
      return null;
    }
  }, [applyMePayload]);

  const clearLocalAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    setCapabilities(DEFAULT_CAPABILITIES);
    setMechanicProfile(null);
    setActiveMode("rider");
    queryClient.clear();
  }, []);

  useEffect(() => {
    setSessionEndedHandler(() => {
      clearLocalAuth();
    });

    setMechanicAccessRevokedHandler(() => {
      setActiveMode("rider");
      refreshMe();
    });

    restoreSession();

    return () => {
      setSessionEndedHandler(null);
      setMechanicAccessRevokedHandler(null);
    };
  }, [clearLocalAuth, refreshMe]);

  const restoreSession = async () => {
    try {
      const [storedToken, storedUser, storedMode] = await Promise.all([
        storage.getToken(),
        storage.getUser(),
        storage.getMode(),
      ]);

      if (storedToken) {
        setToken(storedToken);

        if (storedUser) {
          setUser(storedUser);
          setCapabilities(storedUser.capabilities ?? DEFAULT_CAPABILITIES);
          setMechanicProfile(storedUser.mechanic_profile ?? null);
        }

        // Hydrate fresh capabilities from backend before finalizing mode
        const freshUser = await refreshMe();
        const canUseMechanic =
          freshUser?.capabilities?.can_use_mechanic_mode ??
          storedUser?.capabilities?.can_use_mechanic_mode ??
          false;

        const resolvedMode: WorkspaceMode =
          storedMode === "mechanic" && canUseMechanic ? "mechanic" : "rider";

        setActiveMode(resolvedMode);
        await storage.setMode(resolvedMode);
      }
    } catch (e) {
      console.error("Failed to restore session:", e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await client.post("/login", { email, password });
    const { token: userToken, user: userData } = response.data;

    await storage.setToken(userToken);
    await storage.setUser(userData);
    await storage.setMode("rider");

    setToken(userToken);
    setUser(userData);
    setActiveMode("rider");

    // Fetch capabilities & mechanic profile immediately after login
    await refreshMe();
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    password_confirmation: string,
  ) => {
    await client.post("/register", {
      name,
      email,
      password,
      password_confirmation,
    });
  };

  const switchMode = useCallback(
    async (mode: WorkspaceMode): Promise<boolean> => {
      if (mode === "mechanic") {
        // Verify latest eligibility before entering Mechanic Mode
        const latest = capabilities.can_use_mechanic_mode
          ? null
          : await refreshMe();

        const eligible =
          capabilities.can_use_mechanic_mode ||
          Boolean(latest?.capabilities?.can_use_mechanic_mode);

        if (!eligible) {
          return false;
        }
      }

      setActiveMode(mode);
      await storage.setMode(mode);
      return true;
    },
    [capabilities.can_use_mechanic_mode, refreshMe],
  );

  const logout = async () => {
    try {
      await client.post("/logout");
    } catch {
      // Ignore network errors on logout
    } finally {
      await storage.clearSession();
      clearLocalAuth();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        capabilities,
        mechanicProfile,
        activeMode,
        loading,
        isInitializing: loading,
        login,
        register,
        logout,
        refreshMe,
        switchMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
