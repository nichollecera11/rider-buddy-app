import axios from "axios";
import { storage } from "../utils/storage";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://192.168.100.6:8000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true",
  },
  timeout: 10000,
});

client.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onSessionEnded: (() => void) | null = null;
let onMechanicAccessRevoked: (() => void) | null = null;

export function setSessionEndedHandler(handler: (() => void) | null) {
  onSessionEnded = handler;
}

export function setMechanicAccessRevokedHandler(handler: (() => void) | null) {
  onMechanicAccessRevoked = handler;
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.log("[API ERROR DETAILS]", {
      method: error.config?.method,
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });

    const status: number | undefined = error.response?.status;
    const errorCode: string | undefined = error.response?.data?.error_code;
    const message: string = String(error.response?.data?.message ?? "");
    const isLoginCall = String(error.config?.url ?? "").includes("/login");

    const sessionEnded =
      !isLoginCall &&
      (status === 401 ||
        (status === 403 && message.toLowerCase().includes("banned")));

    if (sessionEnded) {
      await storage.clearSession();
      onSessionEnded?.();
      return Promise.reject(error);
    }

    // If Mechanic Mode access is denied/revoked, fall back to Rider Mode without logging out
    const mechanicRevoked =
      status === 403 &&
      (errorCode === "MECHANIC_PROFILE_REQUIRED" ||
        errorCode === "MECHANIC_NOT_VERIFIED");

    if (mechanicRevoked) {
      await storage.setMode("rider");
      onMechanicAccessRevoked?.();
    }

    return Promise.reject(error);
  },
);

export default client;
