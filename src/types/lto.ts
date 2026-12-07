export type LtoStatus = "pending" | "approved" | "rejected";

export interface LtoComplianceRecord {
  id: number;
  user_motorcycle_id: number;
  plate_number: string;
  engine_number: string;
  chassis_number: string;
  registration_expiry: string;
  status: LtoStatus;
  rejection_reason?: string | null;
  remarks?: string | null;
  verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface LtoUploadFile {
  uri: string;
  name: string;
  type: string;
}

export interface SubmitLtoPayload {
  plate_number: string;
  engine_number: string;
  chassis_number: string;
  registration_expiry: string;
  file: LtoUploadFile;
}
