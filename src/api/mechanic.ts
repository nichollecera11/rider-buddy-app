import {
  ConsultationStatus,
  ConsultationType,
  MechanicConsultation,
  MechanicDashboardData,
  MechanicOwnProfile,
  SendMechanicOtpResponse,
  UpdateMechanicShopPayload,
  VerifyMechanicOtpResponse,
} from "../types/mechanic";
import client from "./client";

export const mechanicApi = {
  async updateShopProfile(
    mechanicId: number,
    payload: UpdateMechanicShopPayload,
  ): Promise<MechanicOwnProfile> {
    const response = await client.patch(`/mechanics/${mechanicId}`, payload);
    return response.data.data;
  },

  async getDashboard(): Promise<MechanicDashboardData> {
    const response = await client.get("/mechanic/dashboard");
    return response.data.data;
  },

  async toggleAvailability(payload: {
    is_available: boolean;
    latitude?: number;
    longitude?: number;
  }) {
    const response = await client.patch("/mechanic/availability", payload);
    return response.data.data;
  },

  async getConsultations(params?: {
    status?: ConsultationStatus;
    type?: ConsultationType;
  }): Promise<MechanicConsultation[]> {
    const response = await client.get("/mechanic/consultations", { params });
    return Array.isArray(response.data.data) ? response.data.data : [];
  },

  async acceptConsultation(
    consultationId: number,
  ): Promise<MechanicConsultation> {
    const response = await client.put(`/consultations/${consultationId}`, {
      status: "accepted",
    });
    return response.data.data;
  },

  async getMyProfile(): Promise<MechanicOwnProfile | null> {
    try {
      const response = await client.get("/mechanic-profile");
      return response.data.data ?? null;
    } catch {
      return null;
    }
  },

  async sendApplicationOtp(
    contactNumber: string,
  ): Promise<SendMechanicOtpResponse> {
    const response = await client.post("/mechanic/apply/otp/send", {
      contact_number: contactNumber,
    });
    return response.data.data;
  },

  async verifyApplicationOtp(
    contactNumber: string,
    otp: string,
  ): Promise<VerifyMechanicOtpResponse> {
    const response = await client.post("/mechanic/apply/otp/verify", {
      contact_number: contactNumber,
      otp,
    });
    return response.data.data;
  },

  async applyAsMechanic(formData: FormData) {
    const response = await client.post("/mechanic/apply", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 45000,
    });
    return response.data.data;
  },

  async resubmitApplication(mechanicId: number, formData: FormData) {
    formData.append("_method", "PATCH");
    const response = await client.post(`/mechanics/${mechanicId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 45000,
    });
    return response.data.data;
  },
};
