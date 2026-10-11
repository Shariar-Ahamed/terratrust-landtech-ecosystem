export type Language = 'bn' | 'en';

export type SurveyType = 'CS' | 'SA' | 'RS' | 'BS';

export type DocumentType = 'KHATIAN' | 'DEED' | 'PORCHA';

export type ReviewStatus = 'PENDING_REVIEW' | 'REVIEWED_AND_CONFIRMED' | 'REJECTED';

export type VerificationStatus = 'VERIFIED' | 'TAMPER_DETECTED' | 'SAMPLE_MATCH' | 'DISCREPANCY_FOUND';

export type MutationStage = 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'NEEDS_CORRECTION' | 'APPROVED' | 'REJECTED';

export type UserRole =
  | 'CITIZEN'
  | 'LAND_OFFICER'
  | 'APPROVING_OFFICER'
  | 'AUDITOR'
  | 'SYSTEM_ADMIN'
  | 'TAHSILDAR'
  | 'AC_LAND'
  | 'ADMIN';

export interface LandArea {
  value: number;
  unit: 'decimal' | 'acre' | 'katha' | 'bigha';
}

export interface LandOwner {
  name: string;
  father_name: string;
  nid: string;
  share: string;
}

export interface LandRecord {
  record_id: string;
  survey_type: SurveyType;
  district: string;
  upazila: string;
  mouza: string;
  jl_number: string;
  khatian_number: string;
  dag_number: string;
  land_type: string;
  land_area: LandArea;
  ownership_share: string;
  owners: LandOwner[];
  previous_khatian_ref?: string;
  sha256_hash: string;
  verification_status: VerificationStatus;
  last_updated: string;
  source_document_id?: string;
  review_status?: ReviewStatus;
}

export interface RegisteredDeed {
  deed_number: string;
  sub_registry_office: string;
  registration_date: string;
  seller: {
    name: string;
    nid: string;
    address: string;
  };
  buyer: {
    name: string;
    nid: string;
    address: string;
  };
  plot_details: {
    district: string;
    upazila: string;
    mouza: string;
    jl_number: string;
    khatian_number: string;
    dag_number: string;
    transferred_area: number;
    unit: string;
  };
  deed_value_bdt: number;
  sha256_hash: string;
  mutation_initiated: boolean;
}

export interface MutationTimelineEvent {
  stage: MutationStage;
  timestamp: string;
  actor_role: UserRole;
  note: string;
}

export interface MutationApplication {
  application_id: string;
  tracking_number: string;
  applicant_name: string;
  applicant_nid: string;
  applicant_phone?: string;
  deed_number: string;
  target_khatian_number: string;
  mouza: string;
  dag_number: string;
  proposed_area: number;
  unit: string;
  status: MutationStage;
  submitted_at: string;
  updated_at?: string;
  timeline: MutationTimelineEvent[];
  reviewer_comments?: string;
}

export interface AuditLogEntry {
  // Primary Cryptographic Ledger Fields (Image Match)
  record_id: string; // e.g. 'AUD-2026-00142'
  action: string;    // e.g. 'Land record updated'
  actor: string;     // e.g. 'USR-DEMO-008'
  role: string;      // e.g. 'Demo Officer'
  timestamp: string; // e.g. '2026-10-11 10:42:18'
  result: 'Success' | 'Failed' | 'Tamper Alert';
  previous_hash: string; // e.g. '8b2fa41c8802d7e9...a91c'
  current_hash: string;  // e.g. '3d71e2c20491ba4f...c204'
  integrity_status: 'Hash check passed' | 'Tamper detected' | 'Verified';

  // Legacy/Compatibility fields
  log_id?: string;
  action_type?: 'OCR_EXTRACTION' | 'RECORD_CONFIRMED' | 'VERIFICATION_CHECK' | 'TAMPER_ALERT' | 'MUTATION_STATE_CHANGE' | string;
  reference_id?: string;
  actor_role?: UserRole | string;
  details?: string;
  sha256_snapshot?: string;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'offline';
  backend_connected: boolean;
  database: {
    engine: 'MongoDB' | 'MemoryFallback';
    connected: boolean;
  };
  ocr_engine: {
    tesseract_installed: boolean;
    bengali_language_pack: boolean;
    opencv_available: boolean;
    status: string;
  };
}

export interface AddressInfo {
  division: string;
  district: string;
  upazila: string;
  post_code: string;
  address_line: string;
}

export interface UserProfile {
  user_id: string;
  username: string;
  role: UserRole | string;
  organization: string;
  name: string;
  name_en?: string;
  phone: string;
  email: string;
  father_name?: string;
  father_name_en?: string;
  mother_name?: string;
  mother_name_en?: string;
  marital_status?: string;
  dob?: string;
  birth_place?: string;
  religion?: string;
  gender?: string;
  nid: string;
  birth_reg_no?: string;
  blood_group?: string;
  occupation?: string;
  nationality?: string;
  disability?: string;
  is_expat?: string;
  present_address?: AddressInfo;
  permanent_address?: AddressInfo;
  is_verified?: boolean;
  profile_completeness?: number;
}

