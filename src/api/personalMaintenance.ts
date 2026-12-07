import type {
    CreatePersonalMaintenancePayload,
    PersonalMaintenanceEntry,
    UpdatePersonalMaintenancePayload,
} from "../types/personalMaintenance";
import client from "./client";

export const personalMaintenanceApi = {
  async listForMotorcycle(
    motorcycleId: number,
  ): Promise<PersonalMaintenanceEntry[]> {
    const response = await client.get("/personal-maintenance-entries", {
      params: { user_motorcycle_id: motorcycleId },
    });
    return Array.isArray(response.data?.data) ? response.data.data : [];
  },

  async create(
    payload: CreatePersonalMaintenancePayload,
  ): Promise<PersonalMaintenanceEntry> {
    const response = await client.post(
      "/personal-maintenance-entries",
      payload,
    );
    return response.data.data;
  },

  async update(
    entryId: number,
    payload: UpdatePersonalMaintenancePayload,
  ): Promise<PersonalMaintenanceEntry> {
    const response = await client.patch(
      `/personal-maintenance-entries/${entryId}`,
      payload,
    );
    return response.data.data;
  },

  async remove(entryId: number): Promise<void> {
    await client.delete(`/personal-maintenance-entries/${entryId}`);
  },
};
