export type LtoStatus = "pending" | "approved" | "rejected";
export type LtoDocSlot = "cr" | "or";

export interface LtoComplianceRecord {
  id: number;
  user_motorcycle_id: number;
  mv_file_number?: string | null;
  cr_number?: string | null;
  or_number?: string | null;
  or_date?: string | null;
  lto_field_office?: string | null;
  plate_number: string;
  engine_number: string;
  chassis_number: string;
  registration_expiry: string;
  has_cr_document?: boolean;
  has_or_document?: boolean;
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
  width?: number;
  height?: number;
}

export interface SubmitLtoPayload {
  mv_file_number: string;
  cr_number: string;
  or_number: string;
  or_date: string;
  lto_field_office?: string;
  plate_number: string;
  engine_number: string;
  chassis_number: string;
  registration_expiry: string;
  cr_file: LtoUploadFile;
  or_file: LtoUploadFile;
}
