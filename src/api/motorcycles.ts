import {
  Brand,
  Motorcycle,
  RegisterMotorcyclePayload,
} from "../types/motorcycle";
import client from "./client";

export async function fetchMotorcycles(): Promise<Motorcycle[]> {
  const response = await client.get("/user-motorcycles");
  return response.data.data;
}

export async function fetchMotorcycleById(id: number): Promise<Motorcycle> {
  const response = await client.get(`/user-motorcycles/${id}`);
  return response.data.data;
}
export async function fetchArchivedMotorcycles(): Promise<Motorcycle[]> {
  const response = await client.get("/user-motorcycles/archived");
  return response.data.data;
}
export async function fetchArchivedMotorcycleById(
  id: number,
): Promise<Motorcycle> {
  const response = await client.get(`/user-motorcycles/archived/${id}`);
  return response.data.data;
}

export async function fetchBrands(): Promise<Brand[]> {
  const response = await client.get("/brands");
  return response.data.data;
}

export async function registerMotorcycle(
  payload: RegisterMotorcyclePayload,
): Promise<Motorcycle> {
  const response = await client.post("/user-motorcycles", payload);
  return response.data.data;
}

export async function setPrimaryMotorcycle(id: number): Promise<Motorcycle> {
  const response = await client.patch(`/user-motorcycles/${id}`, {
    is_main: true,
  });
  return response.data?.data ?? response.data;
}

export async function archiveMotorcycle(id: number): Promise<void> {
  await client.delete(`/user-motorcycles/${id}`);
}

export interface UpdateMotorcycleDetailsPayload {
  nickname?: string | null;
  current_odometer?: number | null;
  color?: string | null;
}

export async function updateMotorcycleDetails(
  id: number,
  payload: UpdateMotorcycleDetailsPayload,
): Promise<Motorcycle> {
  const response = await client.patch(`/user-motorcycles/${id}`, payload);
  return response.data?.data ?? response.data;
}

export async function restoreArchivedMotorcycle(
  id: number,
  setAsMain = false,
): Promise<Motorcycle> {
  const response = await client.post(
    `/user-motorcycles/archived/${id}/restore`,
    {
      set_as_main: setAsMain,
    },
  );
  return response.data?.data ?? response.data;
}
