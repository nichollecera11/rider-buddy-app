import * as SecureStore from "expo-secure-store";
import { AuthUser, WorkspaceMode } from "../types/auth";

const TOKEN_KEY = "rider_buddy_token";
const USER_KEY = "rider_buddy_user";
const MODE_KEY = "rider_buddy_mode";

export const storage = {
  getToken: async (): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken: async (token: string): Promise<void> => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  removeToken: async (): Promise<void> => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },

  getUser: async (): Promise<AuthUser | null> => {
    try {
      const data = await SecureStore.getItemAsync(USER_KEY);
      return data ? (JSON.parse(data) as AuthUser) : null;
    } catch {
      return null;
    }
  },
  setUser: async (user: AuthUser): Promise<void> => {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },
  removeUser: async (): Promise<void> => {
    await SecureStore.deleteItemAsync(USER_KEY);
  },

  getMode: async (): Promise<WorkspaceMode> => {
    try {
      const mode = await SecureStore.getItemAsync(MODE_KEY);
      return mode === "mechanic" ? "mechanic" : "rider";
    } catch {
      return "rider";
    }
  },
  setMode: async (mode: WorkspaceMode): Promise<void> => {
    await SecureStore.setItemAsync(MODE_KEY, mode);
  },
  removeMode: async (): Promise<void> => {
    await SecureStore.deleteItemAsync(MODE_KEY);
  },

  clearSession: async (): Promise<void> => {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
      SecureStore.deleteItemAsync(MODE_KEY),
    ]);
  },
};

export default storage;
