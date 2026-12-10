import { AuthUser } from "../types/auth";
import client, { API_BASE_URL } from "./client";

const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;

  if (url.startsWith("/")) {
    return `${SERVER_ORIGIN}${url}`;
  }

  return url.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
    SERVER_ORIGIN,
  );
}

export const profileApi = {
  async updateProfile(formData: FormData): Promise<{
    message: string;
    data: AuthUser;
  }> {
    const response = await client.post("/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 30000,
    });

    return {
      message: response.data?.message ?? "Profile updated successfully.",
      data: response.data.data,
    };
  },

  async submitRiderVerification(formData: FormData): Promise<{
    message: string;
    data: AuthUser;
  }> {
    const response = await client.post("/profile/verify-id", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 45000,
    });

    return {
      message:
        response.data?.message ??
        "ID verification submitted! Our team will review your documents shortly.",
      data: response.data.data,
    };
  },
};
