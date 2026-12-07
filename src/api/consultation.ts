import type {
  ConsultationDetail,
  DiagnosticReport,
  DiagnosticReportPayload,
  MaintenanceLog,
  MaintenanceLogPayload,
  PendingQrScan,
  UpdateLocationPayload,
} from "../types/consultation";
import client from "./client";

export const consultationApi = {
  async getById(id: string | number): Promise<ConsultationDetail> {
    const response = await client.get(`/consultations/${id}`);
    return response.data.data;
  },

  async accept(id: number): Promise<ConsultationDetail> {
    const response = await client.patch(`/consultations/${id}`, {
      status: "accepted",
    });
    return response.data.data;
  },

  async cancel(id: number, reason?: string): Promise<void> {
    await client.delete(
      `/consultations/${id}`,
      reason ? { data: { reason } } : undefined,
    );
  },

  async generateQr(id: number): Promise<{
    token: string;
    expires_at: string;
    expires_in_seconds: number;
  }> {
    const response = await client.post(`/consultations/${id}/qr-challenge`);
    return response.data.data;
  },

  async scanQr(
    id: number,
    token: string,
  ): Promise<{
    challenge_id: number;
    consultation_id: number;
    confirmation_expires_at: string;
  }> {
    const response = await client.post(
      `/consultations/${id}/qr-challenge/scan`,
      {
        token: token.trim(),
      },
    );
    return response.data.data;
  },

  async getPendingQrScan(id: number): Promise<PendingQrScan | null> {
    const response = await client.get(
      `/consultations/${id}/qr-challenge/pending`,
    );
    return response.data.data ?? null;
  },

  async confirmQrArrival(
    id: number,
    challengeId: number,
    confirmed: boolean,
  ): Promise<{ confirmed: boolean; status: string }> {
    const response = await client.post(
      `/consultations/${id}/qr-challenge/confirm`,
      {
        challenge_id: challengeId,
        confirmed,
      },
    );
    return response.data.data;
  },

  async createDiagnosticReport(
    consultationId: number,
    payload: DiagnosticReportPayload,
  ): Promise<DiagnosticReport> {
    const response = await client.post(
      `/consultations/${consultationId}/diagnostic-reports`,
      payload,
    );
    return response.data.data;
  },

  async updateDiagnosticReport(
    reportId: number,
    payload: DiagnosticReportPayload,
  ): Promise<DiagnosticReport> {
    const response = await client.patch(
      `/diagnostic-reports/${reportId}`,
      payload,
    );
    return response.data.data;
  },

  async createMaintenanceLog(
    payload: MaintenanceLogPayload,
  ): Promise<MaintenanceLog> {
    const response = await client.post("/maintenance-logs", payload);
    return response.data.data;
  },

  async complete(id: number): Promise<ConsultationDetail> {
    const response = await client.post(`/consultations/${id}/complete`);
    return response.data.data;
  },
  async updateLocation(
    id: number,
    payload: UpdateLocationPayload,
  ): Promise<ConsultationDetail> {
    const response = await client.patch(
      `/consultations/${id}/location`,
      payload,
    );
    return response.data.data;
  },
};
