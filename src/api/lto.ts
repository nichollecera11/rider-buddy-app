import type { LtoComplianceRecord, SubmitLtoPayload } from "../types/lto";
import client from "./client";

export const ltoApi = {
  async listForMotorcycle(
    motorcycleId: number,
  ): Promise<LtoComplianceRecord[]> {
    const response = await client.get("/lto-compliance", {
      params: { user_motorcycle_id: motorcycleId },
    });
    const list: LtoComplianceRecord[] = Array.isArray(response.data?.data)
      ? response.data.data
      : [];
    return list.filter((item) => item.user_motorcycle_id === motorcycleId);
  },

  async submit(
    motorcycleId: number,
    payload: SubmitLtoPayload,
  ): Promise<LtoComplianceRecord> {
    const formData = new FormData();
    formData.append("plate_number", payload.plate_number);
    formData.append("engine_number", payload.engine_number);
    formData.append("chassis_number", payload.chassis_number);
    formData.append("registration_expiry", payload.registration_expiry);
    formData.append("file", {
      uri: payload.file.uri,
      name: payload.file.name,
      type: payload.file.type,
    } as any);

    const response = await client.post(
      `/lto-compliance/${motorcycleId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000,
      },
    );

    return response.data.data;
  },

  getImageUrl(ltoId: number): string {
    const base = (client.defaults.baseURL || "").replace(/\/+$/, "");
    return `${base}/lto-compliance/${ltoId}/image`;
  },
  async listAll(): Promise<LtoComplianceRecord[]> {
    const response = await client.get("/lto-compliance");
    return Array.isArray(response.data?.data) ? response.data.data : [];
  },
};
