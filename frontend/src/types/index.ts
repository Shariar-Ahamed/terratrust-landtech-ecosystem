export type Language = 'bn' | 'en';

export type SurveyType = 'CS' | 'SA' | 'RS' | 'BS';

export type DocumentType = 'KHATIAN' | 'DEED' | 'PORCHA';

export type ReviewStatus = 'PENDING_REVIEW' | 'REVIEWED_AND_CONFIRMED' | 'REJECTED';

export type VerificationStatus = 'VERIFIED' | 'TAMPER_DETECTED' | 'SAMPLE_MATCH' | 'DISCREPANCY_FOUND';

export type MutationStage = 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'NEEDS_CORRECTION' | 'AWAITING_PAYMENT' | 'APPROVED' | 'REJECTED';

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
  applicant_id?: string;
  applicant_name: string;
  applicant_nid: string;
  applicant_role?: string;
  applicant_phone?: string;
  applicant_father_name?: string;
  ownership_source?: string;
  deed_number: string;
  deed_date?: string;
  sub_registry_office?: string;
  seller_name?: string;
  target_khatian_number: string;
  mouza: string;
  dag_number: string;
  jl_number?: string;
  district?: string;
  upazila?: string;
  survey_type?: string;
  land_type?: string;
  boundaries?: string;
  attached_docs?: string[];
  proposed_area: number;
  unit?: string;
  status: MutationStage;
  submitted_at: string;
  updated_at?: string;
  timeline: MutationTimelineEvent[];
  reviewer_comments?: string;
  payment_status?: 'UNPAID' | 'PAID' | string;
  payment_amount?: number;
  payment_method?: string;
  payment_txn_id?: string;
  payment_date?: string;
  is_hidden?: boolean;
  hidden_at?: string;
  hidden_by?: string;
  restored_at?: string;
  restored_by?: string;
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

export interface AdminUserAccount {
  user_id: string;
  username: string;
  password?: string;
  role: UserRole | string;
  name: string;
  name_en?: string;
  phone: string;
  email: string;
  organization: string;
  organization_en?: string;
  nid: string;
  is_verified?: boolean;
  status?: string;
}

export interface OCRExtractedFields {
  record_id?: string;
  survey_type?: string;
  district?: string;
  upazila?: string;
  mouza?: string;
  jl_number?: string;
  khatian_number?: string;
  dag_number?: string;
  land_type?: string;
  land_area?: string | number;
  owner_name?: string;
  owner_nid?: string;
  [key: string]: any;
}

export interface OCRResponse {
  status: 'COMPLETED' | 'DEPENDENCY_UNAVAILABLE' | 'OCR_FAILED' | string;
  ocr_mode: 'REAL_OCR' | 'SYNTHETIC_SAMPLE' | 'SYNTHETIC_FALLBACK' | 'REAL_OCR_ATTEMPTED' | string;
  is_synthetic: boolean;
  sample_key: string | null;
  sha256_hash: string;
  confidence_score: number;
  ocr_raw_text: string;
  extracted_fields: OCRExtractedFields;
  review_status: 'NEEDS_REVIEW' | 'VERIFIED' | string;
  preprocessing?: {
    engine?: string;
    pipeline?: string[];
    original_dimensions?: { width: number; height: number };
  };
  engine_info?: {
    engine?: string;
    tesseract_version?: string;
    languages_used?: string;
    total_words_evaluated?: number;
    raw_character_count?: number;
    [key: string]: any;
  };
  error?: string;
  installation_guide?: string;
  notice?: string;
}

export interface OCREngineStatus {
  tesseract_available: boolean;
  executable_path: string | null;
  version: string | null;
  bengali_language_pack: boolean;
  english_language_pack: boolean;
  installed_languages: string[];
  opencv_available: boolean;
  detail: string;
}

export interface OCRStatusResponse {
  service: string;
  supported_languages: string[];
  supported_formats: string[];
  max_file_size_bytes: number;
  engine_status: OCREngineStatus;
  preprocessing_pipeline: string[];
}

export type OCRReadinessState = 'CHECKING' | 'READY' | 'PARTIALLY_AVAILABLE' | 'UNAVAILABLE';

export interface GeminiCandidateFields {
  survey_type: string | null;
  district: string | null;
  upazila: string | null;
  mouza: string | null;
  jl_number: string | null;
  khatian_number: string | null;
  dag_number: string | null;
  land_type: string | null;
  land_area: number | null;
  owner_name: string | null;
  father_name: string | null;
  owner_nid: string | null;
  ownership_share: string | null;
  [key: string]: any;
}

export interface GeminiOCRResponse {
  status: 'COMPLETED' | 'API_KEY_MISSING' | 'MALFORMED_OUTPUT' | 'FAILED' | string;
  ocr_engine: 'GEMINI_EXP' | string;
  model_used: string;
  is_experiment: boolean;
  sha256_hash?: string;
  filename?: string;
  file_size_bytes?: number;
  ocr_raw_text: string;
  extracted_fields: GeminiCandidateFields;
  uncertain_fields: string[];
  confidence_assessment?: 'high' | 'medium' | 'low' | string;
  execution_time_ms?: number;
  notes?: string;
  error?: string;
  action_hint?: string;
}

export interface GeminiStatusResponse {
  service: string;
  configured: boolean;
  model: string;
  status: 'READY' | 'API_KEY_NOT_CONFIGURED' | string;
  notice: string;
  configuration_hint: string;
}

export interface LandRecordCreatePayload {
  record_id?: string;
  survey_type: string;
  district: string;
  upazila: string;
  mouza: string;
  jl_number: string;
  khatian_number: string;
  dag_number: string;
  dag_numbers?: string[];
  land_type: string;
  land_area: number;
  unit?: string;
  owner_name: string;
  father_name?: string;
  owner_nid: string;
  ownership_share?: string;
  status?: string;
  extracted_date?: string;
  review_status?: string;
  source_doc_hash?: string;
  ocr_confidence?: number;
  co_owners?: Array<{
    name: string;
    share: number;
    relation?: string;
    father_name?: string;
    nid?: string;
  }>;
}

export interface LandRecordCreateResponse {
  status: string;
  message: string;
  record: {
    record_id: string;
    survey_type: string;
    district: string;
    upazila: string;
    mouza: string;
    jl_number: string;
    khatian_number: string;
    dag_number: string;
    land_type: string;
    land_area: number;
    unit: string;
    owner_name: string;
    owner_nid: string;
    status: string;
    extracted_date?: string;
    review_status: string;
    source_doc_hash?: string;
  };
  audit_entry: {
    record_id: string;
    action: string;
    actor: string;
    role: string;
    timestamp: string;
    result: string;
    previous_hash: string;
    current_hash: string;
    integrity_status: string;
    details?: string;
  };
  disclaimer: string;
}

