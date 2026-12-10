import type {
  LtoComplianceRecord,
  LtoDocSlot,
  SubmitLtoPayload,
} from "../types/lto";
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
    formData.append("mv_file_number", payload.mv_file_number);
    formData.append("cr_number", payload.cr_number);
    formData.append("or_number", payload.or_number);
    formData.append("or_date", payload.or_date);
    if (payload.lto_field_office?.trim()) {
      formData.append("lto_field_office", payload.lto_field_office.trim());
    }
    formData.append("plate_number", payload.plate_number);
    formData.append("engine_number", payload.engine_number);
    formData.append("chassis_number", payload.chassis_number);
    formData.append("registration_expiry", payload.registration_expiry);

    formData.append("cr_file", {
      uri: payload.cr_file.uri,
      name: payload.cr_file.name,
      type: payload.cr_file.type,
    } as any);

    formData.append("or_file", {
      uri: payload.or_file.uri,
      name: payload.or_file.name,
      type: payload.or_file.type,
    } as any);

    const response = await client.post(
      `/lto-compliance/${motorcycleId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 45000,
      },
    );

    return response.data.data;
  },

  getImageUrl(ltoId: number, doc: LtoDocSlot = "cr"): string {
    const base = (client.defaults.baseURL || "").replace(/\/+$/, "");
    return `${base}/lto-compliance/${ltoId}/image?doc=${doc}`;
  },
  async listAll(): Promise<LtoComplianceRecord[]> {
    const response = await client.get("/lto-compliance");
    return Array.isArray(response.data?.data) ? response.data.data : [];
  },
};
