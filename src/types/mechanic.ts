export type ConsultationStatus =
  | "pending"
  | "accepted"
  | "ongoing"
  | "completed"
  | "cancelled";

export type ConsultationType = "sos" | "standard";

export interface MechanicConsultation {
  payment_method?: "cash" | "gcash" | "maya" | string | null;
  id: number;
  user_id: number;
  mechanic_id: number;
  user_motorcycle_id: number;
  consultation_type: ConsultationType;
  issue_description: string;
  status: ConsultationStatus;
  location_name: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
  agreed_diagnostic_fee: string | number | null;
  estimated_repair_costs: string | number | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
  } | null;
  motorcycle?: {
    id: number;
    model?: string | null;
    plate_number?: string | null;
    brand?: {
      id?: number;
      name?: string | null;
    } | null;
  } | null;
  media?: Array<{
    id: number;
    file_path?: string;
    file_type?: string;
  }>;
}

export interface MechanicDashboardData {
  mechanic: {
    id: number;
    shop_name: string | null;
    is_available: boolean;
    verification_status: string;
    rating: number;
    latitude: number | string | null;
    longitude: number | string | null;
  };
  counts: {
    pending: number;
    accepted: number;
    ongoing: number;
    completed_today: number;
    total_completed: number;
  };
  active_consultation: MechanicConsultation | null;
}

export type GovIdType =
  | "drivers_license"
  | "national_id"
  | "umid"
  | "passport"
  | "postal_id"
  | "prc_id";

export type KycSlotKey =
  | "gov_id_front"
  | "gov_id_back"
  | "selfie_with_id"
  | "mechanic_certificate";

export interface LocalImageFile {
  uri: string;
  name: string;
  type: string;
  width?: number;
  height?: number;
}

export interface SendMechanicOtpResponse {
  contact_number: string;
  expires_in_seconds?: number;
  debug_otp?: string;
}

export interface VerifyMechanicOtpResponse {
  contact_number: string;
  phone_verification_token: string;
  verified_at: string;
}

export interface GovIdOption {
  value: GovIdType;
  label: string;
  frontCue: string;
  backCue: string;
  checkpoints: string[];
}

export const GOV_ID_OPTIONS: GovIdOption[] = [
  {
    value: "drivers_license",
    label: "LTO Driver's License",
    frontCue:
      "Capture the FRONT of your LTO Driver's License showing the 'Land Transportation Office' header, photo, License No., and expiration date.",
    backCue:
      "Capture the BACK of your LTO Driver's License showing the barcode, DL codes, and restrictions.",
    checkpoints: [
      "Must be an official LTO Driver's License (not a PhilSys or school ID)",
      "License Number, full name, and expiry date must be sharp and uncropped",
    ],
  },
  {
    value: "national_id",
    label: "PhilSys National ID (ePhilID / Card)",
    frontCue:
      "Capture the FRONT of your PhilSys ID showing 'Philippine Identification Card', your photo, and 16-digit PSN.",
    backCue:
      "Capture the BACK of your PhilSys ID showing the QR code, date of birth, and address.",
    checkpoints: [
      "Must be a Philippine Identification Card (PhilSys / ePhilID)",
      "16-digit PhilSys Number (PSN) and QR code must be clearly readable",
    ],
  },
  {
    value: "umid",
    label: "UMID Card",
    frontCue:
      "Capture the FRONT of your UMID card showing the CRN number, photo, and signature.",
    backCue:
      "Capture the BACK of your UMID card showing the magnetic stripe and barcode.",
    checkpoints: [
      "Must be an official SSS/GSIS Unified Multi-Purpose ID",
      "12-digit Common Reference Number (CRN) must be legible",
    ],
  },
  {
    value: "passport",
    label: "Philippine Passport",
    frontCue:
      "Capture the BIO-DATA PAGE of your passport showing your photo, Passport No., and MRZ lines at the bottom.",
    backCue:
      "Capture the EMERGENCY CONTACT / SIGNATURE PAGE inside your passport.",
    checkpoints: [
      "Must be a valid, unexpired Philippine Passport",
      "Machine-readable zone (MRZ) at the bottom must not be cut off",
    ],
  },
  {
    value: "postal_id",
    label: "Philippine Postal ID",
    frontCue:
      "Capture the FRONT of your improved Postal ID showing the PRN number, photo, and validity date.",
    backCue:
      "Capture the BACK of your Postal ID showing the QR code and address.",
    checkpoints: [
      "Must be an unexpired PVC Philippine Postal ID",
      "Postal Reference Number (PRN) must be clear",
    ],
  },
  {
    value: "prc_id",
    label: "PRC Professional ID",
    frontCue:
      "Capture the FRONT of your PRC ID showing your profession, Registration No., and valid-until date.",
    backCue:
      "Capture the BACK of your PRC ID showing the signature and barcode.",
    checkpoints: [
      "Must be an unexpired Professional Regulation Commission ID",
      "Registration number and validity date must be sharp",
    ],
  },
];

export interface MechanicApplicationDraft {
  step: number;
  pendingPhotoSlot: KycSlotKey | null;
  name: string;
  contactNumber: string;
  phoneVerificationToken: string;
  verifiedPhoneNumber: string;
  shopName: string;
  address: string;
  specialization: string;
  bio: string;
  yearsExperience: string;
  diagnosticFeeBase: string;
  serviceFeeStartsAt: string;
  emergencyContact: string;
  offersVulcanizing: boolean;
  offersMobileRescue: boolean;
  is247: boolean;
  offersTowing: boolean;
  latitude: number | null;
  longitude: number | null;
  govIdType: GovIdType | "";
  idTypeConfirmed: boolean;
  govIdFront: LocalImageFile | null;
  govIdBack: LocalImageFile | null;
  selfieWithId: LocalImageFile | null;
  mechanicCertificate: LocalImageFile | null;
}

export interface MechanicOwnProfile {
  id: number;
  name: string | null;
  shop_name: string | null;
  address: string | null;
  bio: string | null;
  specialization: string | null;
  contact_number: string | null;
  emergency_contact: string | null;
  years_experience: number | null;
  diagnostic_fee_base: string | number | null;
  service_fee_starts_at: string | number | null;
  latitude: number | null;
  longitude: number | null;
  offers_vulcanizing: boolean;
  offers_mobile_rescue: boolean;
  is_24_7: boolean;
  offers_towing: boolean;
  verification_status: "pending" | "approved" | "rejected";
  rejection_reason: string | null;
  gov_id_type: GovIdType | null;
  media?: Array<{
    id: number;
    collection: string;
  }>;
}
export interface UpdateMechanicShopPayload {
  shop_name?: string;
  address?: string;
  specialization?: string | null;
  bio?: string | null;
  contact_number?: string;
  emergency_contact?: string | null;
  years_experience?: number;
  diagnostic_fee_base?: number;
  service_fee_starts_at?: number | null;
  offers_vulcanizing?: boolean;
  offers_mobile_rescue?: boolean;
  is_24_7?: boolean;
  offers_towing?: boolean;
}
