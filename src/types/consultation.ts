import type { ConsultationStatus, ConsultationType } from "./mechanic";

import type { Review } from "./review";

export type DiagnosticSeverity = "minor" | "moderate" | "urgent";
export type DiagnosticStatus = "draft" | "issued";

export interface DiagnosticReport {
  id: number;
  consultation_id: number;
  mechanic_id: number;
  findings: string;
  recommended_repairs: string | null;
  severity: DiagnosticSeverity;
  status: DiagnosticStatus;
  issued_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MaintenanceLog {
  id: number;
  consultation_id: number;
  user_motorcycle_id: number;
  mechanic_id: number | null;
  service_type: string;
  description: string | null;
  odometer_reading: number;
  cost: string | number | null;
  is_verified?: boolean;
  created_at: string;
}

export interface PendingQrScan {
  challenge_id: number;
  consultation_id?: number;
  scanned_at?: string | null;
  confirmation_expires_at?: string | null;
  mechanic_name?: string | null;
  mechanic?: {
    id?: number;
    name?: string | null;
    shop_name?: string | null;
    specialization?: string | null;
  } | null;
}

export interface ConsultationDetail {
  payment_method?: "cash" | "gcash" | "maya" | string | null;
  id: number;
  user_id: number;
  mechanic_id: number;
  user_motorcycle_id: number;
  status: ConsultationStatus;
  consultation_type?: ConsultationType | string;
  issue_description?: string | null;
  location_name?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  agreed_diagnostic_fee?: string | number | null;
  estimated_repair_costs?: string | number | null;
  arrived_at?: string | null;
  completed_at?: string | null;
  created_at?: string;
  user?: {
    id: number;
    name: string;
  } | null;
  mechanic?: {
    id?: number;
    user_id?: number;
    name?: string | null;
    specialization?: string | null;
    shop_name?: string | null;
    contact_number?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
  } | null;
  motorcycle?: {
    id?: number;
    brand?: { id?: number; name?: string | null } | string | null;
    model?: string | null;
    plate_number?: string | null;
    current_odometer?: number | null;
  } | null;
  diagnostic_report?: DiagnosticReport | null;
  maintenance_logs?: MaintenanceLog[];
  review?: Review | null;
}

export interface DiagnosticReportPayload {
  findings: string;
  recommended_repairs: string | null;
  severity: DiagnosticSeverity;
  status: DiagnosticStatus;
}

export interface MaintenanceLogPayload {
  consultation_id: number;
  service_type: string;
  description: string | null;
  odometer_reading: number;
  cost?: number | null;
}
export interface UpdateLocationPayload {
  latitude: number;
  longitude: number;
  location_name?: string | null;
}
