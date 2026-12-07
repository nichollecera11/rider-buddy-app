export interface PersonalMaintenanceEntry {
  id: number;
  user_id: number;
  user_motorcycle_id: number;
  service_type: string;
  description: string | null;
  odometer_reading: number | null;
  service_date: string;
  cost: string | number | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePersonalMaintenancePayload {
  user_motorcycle_id: number;
  service_type: string;
  description?: string | null;
  odometer_reading?: number | null;
  service_date: string;
  cost?: number | null;
}

export interface UpdatePersonalMaintenancePayload {
  service_type?: string;
  description?: string | null;
  odometer_reading?: number | null;
  service_date?: string;
  cost?: number | null;
}
